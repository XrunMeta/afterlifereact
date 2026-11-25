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
        system_messages = bundle_to_messages(bundle, speaker=None)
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
