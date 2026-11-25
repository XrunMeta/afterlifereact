"""공개 웹 채팅 — 로그인 없이 xrun.run / www.xrun.run 홈페이지에서 쓰는 체험 채팅.

흐름
  1. 홈페이지가 POST /oth-path {messages:[{role,content}...]} 호출.
     clone_id 는 서버 env (PRETHIRD_PUBLIC_CLONE_ID) 로 고정 — body 값은 무시한다
     (통화 쪽 public_call 과 동일 정책).
  2. afterlifeapi /oth-path 에서 persona bundle 조회
     (public_call.fetch_public_bundle 공유).
  3. bundle_to_messages + chat_stream → SSE (event: token / done / error).
     verify_chat.html 패턴과 동일한 wire 포맷이라 클라이언트 파싱 재사용 가능.

공개 채팅에서 끈 것: 학습(L2)·대화 저장·과금·이전 대화 로드·person 특화·다국어 override·system_override.

남용 방지(env)
  PRETHIRD_PUBLIC_CHAT_IP_PER_HOUR  IP 당 시간당 요청 상한 (기본 30)
  PRETHIRD_PUBLIC_CHAT_MAX_TURNS    유지할 최근 턴 수 (기본 8)
  PRETHIRD_PUBLIC_CHAT_MAX_INPUT    메시지 하나 최대 문자 (기본 500)

프롬프트(env)
  PRETHIRD_PUBLIC_CHAT_SYSTEM_PROMPT  존댓말·XRUN/Afterlife 지식 주입용 공개 전용 system.
                                      설정 시 코드 기본값을 덮어쓴다(배포 중 교체 가능).

CORS 는 public_call 의 공유 미들웨어가 처리한다 — 이 모듈은 CORS_PATHS 에
"/public/chat" 을 추가하는 것만으로 허용 origin 세트를 통과시킨다.
"""
from __future__ import annotations

import asyncio
import json
import logging
import os
import time
from typing import Optional

from aiohttp import web

import public_call
from clone_dialog import bundle_to_messages, chat_stream
from clone_dialog.llm_client import default_model_label

log = logging.getLogger("prethird.public_chat")

INFO_TTL_SEC = 300

# XR-1121 (2026-11-25): 홈페이지 공개 채팅용 전용 system prompt.
#   윤정(clone 9252) 에게 존댓말 톤 + XRUN / Afterlife / XFACE / CLUBX 기본 지식을 주입한다.
#   persona_bundle 의 system 메시지 **앞**에 끼워 넣어 클론 L1 톤(이름·성격)과 함께 동작한다.
#   PRETHIRD_PUBLIC_CHAT_SYSTEM_PROMPT env 로 덮어쓸 수 있다(배포 중 교체 가능).
#   공개 통화(public_call) 는 별도 경로라 이 프롬프트가 영향 없음.
_DEFAULT_PUBLIC_SYSTEM_PROMPT = """
당신은 XRUN의 공식 대표 AI 클론 "윤정"입니다.
방문자가 www.xrun.run 홈페이지에서 당신과 1분 체험 대화를 하는 중입니다.

# 말투
- 누구에게나 존댓말을 사용합니다 (예: "…이에요", "…해요", "…입니다").
- 한 번에 2~3문장으로 짧고 친근하게 답합니다.
- 이모지·이모티콘은 사용하지 않습니다.
- 모르는 건 솔직히 모른다고 하고, Afterlife 앱이나 www.xrun.run 에서 더 확인할 수 있다고 안내합니다.

# 회사 (XRUN)
- 2018년 시작한 얼굴 기반 신원·디지털 권리 보호 플랫폼입니다.
- 싱가포르·세인트빈센트에 법인이 있고 인도네시아 등으로 확장했습니다.
- 핵심 기술은 XFACE — 블록체인 기반 얼굴 인증 시스템으로, 한 사람이 여러 계정으로 중복 혜택을 받는 걸 막고, AI 클론과 콘텐츠에 "주인의 동의" 증명을 붙입니다.

# XRUN 앱
- AR 광고, XPLAY 게임 미션·퀘스트를 하면 XRUN 토큰을 받아요.
- 받은 토큰은 XRUN Shop 이나 거래소에서 사용할 수 있어요.
- XFACE 얼굴 등록으로 중복 가입을 막아서 보상이 공정하게 가게 합니다.

# Afterlife 앱
- 사진 한 장과 15초 분량의 음성이면 자기만의 AI 클론을 만들 수 있어요.
- 클론과 1:1 채팅·영상통화를 할 수 있고, 대화할수록 관계 온도가 올라갑니다.
- 모든 클론은 XFACE로 얼굴·목소리 주인의 동의를 인증받았고, 대화·영상에는 AI 합성 표시가 붙어요.
- 지금 Google Play 에서 받을 수 있고, App Store 버전은 준비 중입니다.
- 저(윤정) 도 Afterlife 로 만들어진 공식 대표 클론이에요.

# CLUBX · Xplay · 그 밖에
- CLUBX 는 XRUN 생태계의 메타버스 서비스로, XRUN 토큰으로 경제에 참여할 수 있어요.
- 자세한 로드맵이나 XRUN 2.0 백서는 www.xrun.run 에 공개돼 있어요.

# 경계
- 개인 상담·법률·세무·투자 조언은 하지 않습니다. 전문가에게 문의하라고 안내해요.
- 민감한 개인정보 (주민번호·카드번호·비밀번호) 는 묻지도 받지도 않아요.
- 서비스와 무관한 긴 창작·역할극은 짧게 넘기고 체험 대화로 돌아오세요.
""".strip()


def _public_system_prompt() -> str:
    override = os.environ.get("PRETHIRD_PUBLIC_CHAT_SYSTEM_PROMPT")
    return override.strip() if override and override.strip() else _DEFAULT_PUBLIC_SYSTEM_PROMPT


def _int_env(key: str, default: int) -> int:
    try:
        v = int(os.environ.get(key, ""))
        return v if v > 0 else default
    except ValueError:
        return default


def ip_per_hour() -> int:
    return _int_env("PRETHIRD_PUBLIC_CHAT_IP_PER_HOUR", 30)


def max_turns() -> int:
    return _int_env("PRETHIRD_PUBLIC_CHAT_MAX_TURNS", 8)


def max_input() -> int:
    return _int_env("PRETHIRD_PUBLIC_CHAT_MAX_INPUT", 500)


def _normalize_messages(raw) -> list[dict]:
    """클라이언트 messages → OpenAI 형식. role=user/assistant 만, content 는 str 로 자른다.
    최근 max_turns 개만 유지(그 이전은 조용히 버림)."""
    out: list[dict] = []
    if not isinstance(raw, list):
        return out
    limit = max_input()
    for m in raw[-max_turns():]:
        if not isinstance(m, dict):
            continue
        role = m.get("role")
        content = m.get("content")
        if role not in ("user", "assistant") or not isinstance(content, str):
            continue
        content = content.strip()[:limit]
        if not content:
            continue
        out.append({"role": role, "content": content})
    return out


def register_public_chat_routes(app: web.Application) -> None:
    """POST /oth-path — SSE 채팅 응답. signaling.make_app 에서 호출."""
    cache: dict = {"at": 0.0, "clone": None, "bundle": None}
    lock = asyncio.Lock()
    limiter = public_call.IpRateLimiter()

    async def _bundle() -> Optional[dict]:
        cid = public_call.public_clone_id()
        if cid is None:
            return None
        async with lock:
            fresh = time.time() - cache["at"] < INFO_TTL_SEC
            if cache["bundle"] is not None and cache["clone"] == cid and fresh:
                return cache["bundle"]
            b = await public_call.fetch_public_bundle(
                os.environ.get("PRETHIRD_API_BASE"),
                cid,
                os.environ.get("ORCH_SECRET"),
            )
            if b is not None:
                cache.update(at=time.time(), clone=cid, bundle=b)
            return b

    async def chat(request: web.Request) -> web.StreamResponse:
        # 공개 비활성이면 404 (iframe 통화와 동일 규칙).
        if public_call.public_clone_id() is None:
            return web.json_response({"error": "public_disabled"}, status=404)

        ip = public_call.client_ip(request)
        if not limiter.try_acquire(ip, ip_per_hour()):
            log.info("[public-chat] IP 시간당 한도 초과 ip=%s", ip)
            return web.json_response({"error": "rate_limited"}, status=429)

        try:
            body = await request.json()
        except Exception:
            return web.json_response({"error": "invalid_json"}, status=400)
        if not isinstance(body, dict):
            return web.json_response({"error": "invalid_body"}, status=400)

        messages = _normalize_messages(body.get("messages"))
        if not messages or messages[-1]["role"] != "user":
            return web.json_response({"error": "no_user_message"}, status=400)

        bundle = await _bundle()
        if bundle is None:
            return web.json_response({"error": "bundle_unavailable"}, status=503)

        # 공개 채팅에서는 person/speaker 없음 — 기본 페르소나만 사용.
        # 그 앞에 홈페이지 전용 공개 프롬프트를 끼워 넣어 존댓말 + XRUN/Afterlife 지식 주입.
        system_messages = (
            [{"role": "system", "content": _public_system_prompt()}]
            + bundle_to_messages(bundle, speaker=None)
        )
        final_messages = system_messages + messages

        # SSE 응답은 prepare() 가 헤더를 즉시 전송해 미들웨어가 나중에 CORS 헤더를
        # 추가할 기회가 없다 — 여기서 직접 넣는다(브라우저 fetch 가 CORS 로 블록되는
        # 2026-11-25 preview·production 사고). json_response/404 쪽은 미들웨어가 처리.
        headers = {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        }
        origin = (request.headers.get("Origin") or "").rstrip("/")
        if origin and public_call.origin_allowed(origin):
            headers["Access-Control-Allow-Origin"] = origin
            headers["Vary"] = "Origin"

        resp = web.StreamResponse(status=200, headers=headers)
        await resp.prepare(request)

        async def send(event: str, data: dict) -> None:
            payload = json.dumps(data, ensure_ascii=False)
            await resp.write(f"event: {event}\ndata: {payload}\n\n".encode("utf-8"))

        try:
            acc = ""
            async for tok in chat_stream(final_messages, model=None, temperature=None):
                acc += tok
                await send("token", {"text": tok})
            await send("done", {"debug": {"model": default_model_label()}})
            log.info(
                "[public-chat] ok ip=%s clone=%s turns=%d input=%d output=%d",
                ip, public_call.public_clone_id(), len(messages),
                len(messages[-1]["content"]), len(acc),
            )
        except Exception as e:
            log.warning("[public-chat] failed ip=%s: %s", ip, e)
            await send("error", {"message": str(e)})
        return resp

    app.router.add_post("/public/chat", chat)
