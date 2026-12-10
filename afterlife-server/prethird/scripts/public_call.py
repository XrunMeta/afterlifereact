"""공개 웹 통화 — www.xrun.run / xrun.run 에 붙이는 체험 통화.

흐름
  1. 파트너 서버가 API 키로 `POST /oth-path` 을 호출해 5분·1회용 토큰을 받는다.
     예제 페이지 `GET /oth-path` 은 서버가 토큰을 HTML 에 넣어 기존 iframe 이 그대로 열린다.
  2. 브라우저가 `GET public/info` 와 `POST offer {public: true}` 에 그 토큰만 보낸다.
     키도 토큰도 없으면 401. 클론 ID 는 브라우저가 고르지 못한다 —
     서버 env `PRETHIRD_PUBLIC_CLONE_ID` 로만 정해진다(바꿀 땐 env 수정 + 재시작).
  3. 클론 정보는 사용자 토큰 대신 ORCH_SECRET 으로 afterlifeapi
     `GET /oth-path` 에서 받는다(사용자 L2 없음).
     키 원문은 `PRETHIRD_PUBLIC_KEYS_FILE` 에 두지 않고 sha256 만 저장한다. 스펙은 docs/public-call-api.md.

공개 통화에서 끄는 것: 학습(L2)·대화 원문 기록·과금(call_sessions)·이전 대화 불러오기·얼굴 처리.
남용 방지(env 로 조정):
  PRETHIRD_PUBLIC_MAX_SEC          1통화 최대 초 (기본 300)
  PRETHIRD_PUBLIC_MAX_CONCURRENT   동시 공개 통화 수 (기본 2)
  PRETHIRD_PUBLIC_IP_PER_HOUR      IP 당 시간당 통화 시작 수 (기본 5)
  PRETHIRD_PUBLIC_ORIGINS          CORS·iframe 허용 출처, 쉼표 구분. "https://*.도메인" 은 하위 도메인 한 단계
                                   (기본 https://xrun.run,https://www.xrun.run,
                                    https://site-x.example.invalid,https://*.site-x.example.invalid
                                    — 뒤 둘은 홈페이지 CF Pages preview·브랜치·배포별 미리보기 주소)
"""
from __future__ import annotations

import asyncio
import json
import logging
import os
import re
import time
from collections import deque
from typing import Callable, Optional

import aiohttp
from aiohttp import web

from public_api import origin_matches, store

log = logging.getLogger("prethird.public_call")

DEFAULT_ORIGINS = (
    "https://xrun.run",
    "https://www.xrun.run",
    # 홈페이지(xrunhomepage26) CF Pages 미리보기 — preview.·브랜치명.·배포해시. 가 매번 달라 와일드카드.
    "https://site-x.example.invalid",
    "https://*.site-x.example.invalid",
)
_LABEL_RE = re.compile(r"^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$")
WINDOW_SEC = 3600
BUNDLE_TIMEOUT_S = 8.0
INFO_TTL_SEC = 300

# CORS 를 붙이는 경로(nginx 가 /prethird 를 떼고 넘긴 경로 기준).
#   /public/chat 은 public_chat.py 의 엔드포인트. 같은 origin 세트를 공유한다.
CORS_PATHS = (
    "/offer", "/healthz", "/public/info", "/public/face", "/public/chat",
    "/public/v1/session",
)
# 얼굴 처리용 DC 메시지 — 공개 통화에서는 받아도 버린다.
FACE_DC_TYPES = frozenset({"turn_face", "face_consent", "face_event"})


def _int_env(key: str, default: int) -> int:
    try:
        v = int(os.environ.get(key, ""))
        return v if v > 0 else default
    except ValueError:
        return default


def public_clone_id() -> Optional[int]:
    """공개 통화 대상 클론. 미설정/이상값이면 None(공개 통화 꺼짐)."""
    try:
        v = int(os.environ.get("PRETHIRD_PUBLIC_CLONE_ID", ""))
    except ValueError:
        return None
    return v if v > 0 else None


def max_sec() -> int:
    return _int_env("PRETHIRD_PUBLIC_MAX_SEC", 300)


def max_concurrent() -> int:
    return _int_env("PRETHIRD_PUBLIC_MAX_CONCURRENT", 2)


def ip_per_hour() -> int:
    return _int_env("PRETHIRD_PUBLIC_IP_PER_HOUR", 5)


def allowed_origins() -> tuple[str, ...]:
    raw = os.environ.get("PRETHIRD_PUBLIC_ORIGINS")
    if not raw:
        return DEFAULT_ORIGINS
    items = tuple(o.strip().rstrip("/") for o in raw.split(",") if o.strip())
    return items or DEFAULT_ORIGINS


def origin_allowed(origin: str) -> bool:
    """허용 출처인가. "https://*.host" 항목은 하위 도메인 정확히 한 단계만(점 포함 금지) 허용."""
    origin = (origin or "").rstrip("/").lower()
    if not origin:
        return False
    for entry in allowed_origins():
        entry = entry.lower()
        if "://*." in entry:
            scheme, host = entry.split("://*.", 1)
            prefix = scheme + "://"
            suffix = "." + host
            if origin.startswith(prefix) and origin.endswith(suffix):
                label = origin[len(prefix):-len(suffix)]
                if _LABEL_RE.match(label):
                    return True
        elif origin == entry:
            return True
    return False


def client_ip(request: web.Request) -> str:
    """실제 사용자 IP. rtc.example.invalid 은 Cloudflare 프록시 뒤라 CF-Connecting-IP 가 정본,
    없으면 nginx 가 넣는 X-Real-IP, 그것도 없으면 소켓 주소(로컬 테스트)."""
    for h in ("CF-Connecting-IP", "X-Real-IP"):
        v = (request.headers.get(h) or "").strip()
        if v:
            return v
    return request.remote or "unknown"


class IpRateLimiter:
    """IP 별 1시간 슬라이딩 윈도 카운터(프로세스 메모리 — 재시작하면 초기화, 의도된 단순함)."""

    def __init__(self, window_sec: int = WINDOW_SEC):
        self.window = window_sec
        self._hits: dict[str, deque] = {}

    def _prune(self, ip: str, now: float) -> deque:
        q = self._hits.setdefault(ip, deque())
        while q and now - q[0] >= self.window:
            q.popleft()
        return q

    def try_acquire(self, ip: str, limit: int, now: Optional[float] = None) -> bool:
        now = time.time() if now is None else now
        q = self._prune(ip, now)
        if len(q) >= limit:
            return False
        q.append(now)
        # 메모리 무한 증가 방지 — 빈 큐 정리
        if len(self._hits) > 5000:
            for k in [k for k, v in self._hits.items() if not v]:
                self._hits.pop(k, None)
        return True


def authorize_public(request: web.Request, *, consume: bool = False,
                     keys_only: bool = False) -> Optional[web.Response]:
    """공개 경로 인증. 통과면 None 이고 request['public_auth'] 를 채운다.

    키는 X-Api-Key 또는 Authorization: Bearer afk_live_… (쿼리스트링은 받지 않는다).
    브라우저 통화는 Bearer pst_… 세션 토큰. consume=True 이면 /offer 에서 1회 사용으로 소진한다.
    """
    raw_key = (request.headers.get("X-Api-Key") or "").strip()
    header = request.headers.get("Authorization") or ""
    bearer = header[7:].strip() if header.startswith("Bearer ") else ""
    origin = (request.headers.get("Origin") or "").rstrip("/")

    if raw_key or bearer.startswith("afk_live_"):
        row = store().authenticate(raw_key or bearer)
        if not row:
            return web.json_response({"error": "unauthorized"}, status=401)
        allowed = list(row.get("origins") or [])
        if origin and not origin_matches(origin, allowed):
            return web.json_response({"error": "origin_denied"}, status=403)
        request["public_auth"] = {
            "kid": str(row.get("hash") or "")[:16],
            "origins": allowed,
            "mc": row.get("max_concurrent"),
            "ip": row.get("ip_per_hour"),
        }
        return None

    if keys_only or not bearer.startswith("pst_"):
        return web.json_response({"error": "unauthorized"}, status=401)
    payload = store().consume_session(bearer) if consume else store().peek_session(bearer)
    if not payload:
        return web.json_response({"error": "unauthorized"}, status=401)
    allowed = list(payload.get("ori") or [])
    if origin and not origin_matches(origin, allowed):
        return web.json_response({"error": "origin_denied"}, status=403)
    request["public_auth"] = {
        "kid": payload.get("kid"),
        "origins": allowed,
        "mc": payload.get("mc"),
        "ip": payload.get("ip"),
    }
    return None


def spend_public_token(request: web.Request) -> Optional[web.Response]:
    """입장 판정을 통과한 뒤 세션 토큰만 1회 사용으로 소진한다. API 키는 그대로 둔다."""
    header = request.headers.get("Authorization") or ""
    bearer = header[7:].strip() if header.startswith("Bearer ") else ""
    if not bearer.startswith("pst_"):
        return None
    if store().consume_session(bearer) is None:
        return web.json_response({"error": "unauthorized"}, status=401)
    return None


def admission_error(mgr, limiter: IpRateLimiter, request: web.Request,
                    auth: Optional[dict] = None) -> Optional[web.Response]:
    """공개 통화 입장 판정. 통과면 None, 막히면 그대로 돌려줄 응답.

    프로세스 동시 상한은 항상 적용한다. 키에 max_concurrent / ip_per_hour 가 있으면
    그 키(또는 그 키로 발급한 토큰)에는 그 값을 쓴다.
    """
    if public_clone_id() is None:
        return web.json_response({"error": "public_disabled"}, status=404)
    if mgr.count_public() >= max_concurrent():
        return web.json_response({"error": "busy"}, status=429)
    kid = (auth or {}).get("kid")
    mc = (auth or {}).get("mc")
    if kid and kid != "page" and isinstance(mc, int) and mc > 0:
        if mgr.count_public_key(kid) >= mc:
            return web.json_response({"error": "busy"}, status=429)
    ip_limit = ip_per_hour()
    ip_cap = (auth or {}).get("ip")
    if isinstance(ip_cap, int) and ip_cap > 0:
        ip_limit = ip_cap
    ip = client_ip(request)
    if not limiter.try_acquire(ip, ip_limit):
        log.info("[public] IP 시간당 한도 초과 ip=%s", ip)
        return web.json_response({"error": "rate_limited"}, status=429)
    return None


async def fetch_public_bundle(api_base: Optional[str], clone_id: int,
                              secret: Optional[str]) -> Optional[dict]:
    """afterlifeapi /oth-path 조회. api_base 는 신뢰 env 출처만(SSRF 방지).
    실패하면 None — 호출부의 STRICT 게이트가 통화를 거부한다."""
    if not api_base or not secret:
        log.warning("[public] PRETHIRD_API_BASE/ORCH_SECRET 미설정 — 공개 bundle 조회 불가")
        return None
    url = f"{api_base.rstrip('/')}/oth-path(clone_id)}"
    try:
        timeout = aiohttp.ClientTimeout(total=BUNDLE_TIMEOUT_S)
        async with aiohttp.ClientSession(timeout=timeout) as s:
            async with s.get(url, headers={"Authorization": f"Bearer {secret}"}) as r:
                if r.status != 200:
                    log.warning("[public] bundle http=%s clone=%s", r.status, clone_id)
                    return None
                bundle = await r.json()
    except Exception as e:
        log.warning("[public] bundle 조회 실패 clone=%s: %s", clone_id, e)
        return None
    if not isinstance(bundle, dict):
        return None
    # 통화 허용 시간 = 공개 통화 상한. 크레딧과 무관(공개 통화는 과금하지 않는다).
    bundle["allowedSec"] = max_sec()
    return bundle


def display_name(bundle: Optional[dict]) -> Optional[str]:
    try:
        name = ((bundle or {}).get("personaBundle") or {}).get("persona", {}).get("displayName")
    except AttributeError:
        return None
    return name.strip()[:40] if isinstance(name, str) and name.strip() else None


def _clean(v, limit: int) -> Optional[str]:
    return v.strip()[:limit] if isinstance(v, str) and v.strip() else None


def public_profile(bundle: Optional[dict]) -> dict:
    """통화 전 화면(앱 홈 피드 카드)용 프로필. API profile 필드, 없으면 전부 None.
    사진은 https 주소만 넘긴다(페이지 <img> 에 그대로 들어가므로)."""
    p = (bundle or {}).get("profile") if isinstance(bundle, dict) else None
    p = p if isinstance(p, dict) else {}
    img = _clean(p.get("imageUrl"), 500)
    return {
        "name": _clean(p.get("name"), 40),
        "username": _clean(p.get("username"), 40),
        "description": _clean(p.get("description"), 300),
        "imageUrl": img if img and img.startswith("https://") else None,
    }


async def enforce_time_cap(sess, seconds: int) -> None:
    """상한 시간이 지나면 안내 신호를 보내고 연결을 끊는다(끊기면 기존 정리 경로가 돈다)."""
    try:
        await asyncio.sleep(seconds)
    except asyncio.CancelledError:
        return
    ch = getattr(sess, "datachannel", None)
    if ch is not None and getattr(ch, "readyState", None) == "open":
        try:
            ch.send(json.dumps({"type": "public_time_up", "max_sec": seconds}))
        except Exception:
            pass
    log.info("[public] 통화 시간 상한 도달 session=%s (%ds)", sess.session_id, seconds)
    pc = getattr(sess, "pc", None)
    if pc is not None:
        await pc.close()


def cancel_timer(sess) -> None:
    t = getattr(sess, "public_timer", None)
    if t is not None:
        t.cancel()
        sess.public_timer = None


# ── CORS · iframe 허용 ───────────────────────────────────────────────────────

def make_cors_middleware():
    @web.middleware
    async def cors_mw(request: web.Request, handler):
        origin = (request.headers.get("Origin") or "").rstrip("/")
        allowed = origin_allowed(origin)
        cors_path = request.path in CORS_PATHS
        if cors_path and request.method == "OPTIONS" and allowed:
            return web.Response(status=204, headers={
                "Access-Control-Allow-Origin": origin,
                "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
                "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Api-Key",
                "Access-Control-Max-Age": "600",
                "Vary": "Origin",
            })
        resp = await handler(request)
        if cors_path and allowed:
            resp.headers["Access-Control-Allow-Origin"] = origin
            resp.headers["Vary"] = "Origin"
        return resp
    return cors_mw


def frame_ancestors_header() -> str:
    return "frame-ancestors 'self' " + " ".join(allowed_origins())


# ── 공개 페이지·정보 라우트 ──────────────────────────────────────────────────

def register_public_routes(app: web.Application, static_dir: str,
                           fetch_face: Callable, face_assets_key: str = "assets") -> None:
    """GET /oth-path(페이지) · /public/info(이름·상한) · /public/face(정면 사진).

    fetch_face(assets, clone_id) -> 로컬 경로 | None  (signaling._fetch_face 주입)
    """
    cache: dict = {"at": 0.0, "clone": None, "bundle": None}
    lock = asyncio.Lock()

    async def _bundle() -> Optional[dict]:
        cid = public_clone_id()
        if cid is None:
            return None
        async with lock:
            fresh = time.time() - cache["at"] < INFO_TTL_SEC
            if cache["bundle"] is not None and cache["clone"] == cid and fresh:
                return cache["bundle"]
            b = await fetch_public_bundle(os.environ.get("PRETHIRD_API_BASE"), cid,
                                          os.environ.get("ORCH_SECRET"))
            if b is not None:
                cache.update(at=time.time(), clone=cid, bundle=b)
            return b

    def _page_token() -> str:
        """예제 페이지가 그대로 통화할 수 있게 서버가 넣는 짧은 토큰. 비밀이 없으면 빈 문자열."""
        try:
            return store().mint_session("page", ["*"])
        except RuntimeError:
            log.warning("[public] 세션 토큰 비밀이 없어 예제 페이지 토큰을 못 만든다")
            return ""

    async def page(_req: web.Request) -> web.Response:
        path = os.path.join(static_dir, "public_call.html")
        with open(path, encoding="utf-8") as f:
            html = f.read().replace("__PUBLIC_CALL_TOKEN__", _page_token())
        return web.Response(text=html, content_type="text/html", headers={
            "Content-Security-Policy": frame_ancestors_header(),
            "Cache-Control": "no-cache",
        })

    async def call_js(_req: web.Request) -> web.StreamResponse:
        resp = web.FileResponse(os.path.join(static_dir, "afterlife-call.js"))
        resp.headers["Cache-Control"] = "no-cache"
        return resp

    async def info(request: web.Request) -> web.Response:
        denied = authorize_public(request)
        if denied is not None:
            return denied
        if public_clone_id() is None:
            return web.json_response({"enabled": False}, status=404)
        b = await _bundle()
        prof = public_profile(b)
        return web.json_response({
            "enabled": b is not None,
            "name": prof["name"] or display_name(b),
            "username": prof["username"],
            "description": prof["description"],
            "imageUrl": prof["imageUrl"],
            "maxSec": max_sec(),
        }, headers={"Cache-Control": "no-cache"})

    async def face(request: web.Request) -> web.StreamResponse:
        denied = authorize_public(request)
        if denied is not None:
            return denied
        cid = public_clone_id()
        b = await _bundle()
        if cid is None or b is None:
            raise web.HTTPNotFound()
        path = await fetch_face(b.get(face_assets_key) or {}, cid)
        if not path or not os.path.isfile(path):
            raise web.HTTPNotFound()
        resp = web.FileResponse(path)
        resp.headers["Cache-Control"] = "private, max-age=300"
        return resp

    async def session(request: web.Request) -> web.Response:
        """서버끼리: API 키로 5분·1회용 통화 토큰을 받는다. 브라우저에는 이 토큰만 넘긴다."""
        denied = authorize_public(request, keys_only=True)
        if denied is not None:
            return denied
        auth = request["public_auth"]
        try:
            token = store().mint_session(
                str(auth.get("kid") or "key"),
                list(auth.get("origins") or []),
                max_concurrent=auth.get("mc") if isinstance(auth.get("mc"), int) else None,
                ip_per_hour=auth.get("ip") if isinstance(auth.get("ip"), int) else None,
            )
        except RuntimeError:
            return web.json_response({"error": "token_secret_missing"}, status=503)
        return web.json_response({
            "token": token, "token_type": "Bearer", "expires_in": 300,
        })

    app.router.add_get("/public/call", page)
    app.router.add_get("/public/afterlife-call.js", call_js)
    app.router.add_get("/public/info", info)
    app.router.add_get("/public/face", face)
    app.router.add_post("/public/v1/session", session)
