"""공개 웹 통화(www.xrun.run iframe · 로그인 없음) — 입장 제한·클론 고정·CORS·iframe 허용."""
import sys, pathlib
import pytest
from aiohttp.test_utils import TestClient, TestServer
from aiortc import RTCPeerConnection

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "scripts"))
import signaling  # noqa: E402
import public_call  # noqa: E402
from signaling import make_app  # noqa: E402

ORIGIN = "https://www.xrun.run"


async def _offer(client, extra=None, headers=None):
    pc = RTCPeerConnection()
    pc.addTransceiver("video", direction="recvonly")
    pc.addTransceiver("audio", direction="recvonly")
    await pc.setLocalDescription(await pc.createOffer())
    body = {"sdp": pc.localDescription.sdp, "type": pc.localDescription.type}
    body.update(extra or {})
    resp = await client.post("/offer", json=body, headers=headers or {})
    return resp, pc


@pytest.fixture
def public_env(monkeypatch):
    monkeypatch.setenv("PRETHIRD_PUBLIC_CLONE_ID", "777")
    monkeypatch.setenv("PRETHIRD_API_BASE", "https://oth-path.example")
    monkeypatch.setenv("ORCH_SECRET", "s3cret")
    monkeypatch.delenv("PRETHIRD_PUBLIC_ORIGINS", raising=False)
    calls = []

    async def fake_public_bundle(api, cid, secret):
        calls.append((api, cid, secret))
        return {"personaBundle": {"persona": {"displayName": "윤정"}}, "assets": {},
                "allowedSec": 300,
                "profile": {"name": "윤정", "username": "yunjeong_4656",
                            "description": "안녕하세요", "imageUrl": "https://x.test/f/1"}}

    async def must_not_call(*a, **k):
        raise AssertionError("공개 통화에서 사용자 토큰 bundle 을 부르면 안 된다")

    monkeypatch.setattr(public_call, "fetch_public_bundle", fake_public_bundle)
    monkeypatch.setattr(signaling, "fetch_bundle", must_not_call)
    monkeypatch.setattr(signaling, "bundle_to_messages", lambda b, **k: [{"role": "system", "content": "x"}])
    return calls


# ── 순수 함수 ───────────────────────────────────────────────────────────────

def test_clone_id_env_parsing(monkeypatch):
    monkeypatch.delenv("PRETHIRD_PUBLIC_CLONE_ID", raising=False)
    assert public_call.public_clone_id() is None
    for bad in ("", "abc", "0", "-3"):
        monkeypatch.setenv("PRETHIRD_PUBLIC_CLONE_ID", bad)
        assert public_call.public_clone_id() is None
    monkeypatch.setenv("PRETHIRD_PUBLIC_CLONE_ID", "42")
    assert public_call.public_clone_id() == 42


def test_limits_defaults(monkeypatch):
    for k in ("PRETHIRD_PUBLIC_MAX_SEC", "PRETHIRD_PUBLIC_MAX_CONCURRENT", "PRETHIRD_PUBLIC_IP_PER_HOUR"):
        monkeypatch.delenv(k, raising=False)
    assert (public_call.max_sec(), public_call.max_concurrent(), public_call.ip_per_hour()) == (300, 2, 5)


def test_rate_limiter_sliding_window():
    lim = public_call.IpRateLimiter(window_sec=3600)
    for i in range(5):
        assert lim.try_acquire("1.2.3.4", 5, now=1000 + i)
    assert not lim.try_acquire("1.2.3.4", 5, now=1010)
    assert lim.try_acquire("5.6.7.8", 5, now=1010)          # 다른 IP 는 별개
    assert lim.try_acquire("1.2.3.4", 5, now=1000 + 3600)    # 가장 오래된 것이 창 밖으로


def test_display_name():
    assert public_call.display_name({"personaBundle": {"persona": {"displayName": " 윤정 "}}}) == "윤정"
    assert public_call.display_name(None) is None
    assert public_call.display_name({"personaBundle": {"persona": {}}}) is None


# ── offer ──────────────────────────────────────────────────────────────────

@pytest.mark.asyncio
async def test_public_disabled_without_env(monkeypatch):
    monkeypatch.delenv("PRETHIRD_PUBLIC_CLONE_ID", raising=False)
    async with TestClient(TestServer(make_app())) as client:
        resp, pc = await _offer(client, {"public": True})
        assert resp.status == 404
        assert (await resp.json())["error"] == "public_disabled"
        assert (await (await client.get("/healthz")).json())["sessions"] == 0
        await pc.close()


@pytest.mark.asyncio
async def test_public_offer_forces_env_clone_and_strips_user_fields(public_env):
    app = make_app()
    async with TestClient(TestServer(app)) as client:
        resp, pc = await _offer(client, {
            "public": True, "clone_id": 1, "access_token": "stolen", "face_consent": True,
        })
        assert resp.status == 200
        assert public_env == [("https://oth-path.example", 777, "s3cret")]
        sess = app["mgr"].get((await resp.json())["session_id"])
        assert sess.is_public is True
        assert sess.clone_id == 777            # 브라우저가 보낸 1 이 아니라 env 값
        assert sess.user_id is None            # 학습·이전 대화·기록 off 의 근거
        assert sess.allowed_sec == 300
        assert getattr(sess, "face_consent", None) in (None, False)
        await pc.close()


@pytest.mark.asyncio
async def test_public_concurrency_cap(public_env, monkeypatch):
    monkeypatch.setenv("PRETHIRD_PUBLIC_MAX_CONCURRENT", "1")
    async with TestClient(TestServer(make_app())) as client:
        r1, pc1 = await _offer(client, {"public": True})
        r2, pc2 = await _offer(client, {"public": True})
        assert r1.status == 200
        assert r2.status == 429 and (await r2.json())["error"] == "busy"
        await pc1.close(); await pc2.close()


@pytest.mark.asyncio
async def test_public_ip_rate_limit_uses_cf_header(public_env, monkeypatch):
    monkeypatch.setenv("PRETHIRD_PUBLIC_IP_PER_HOUR", "1")
    monkeypatch.setenv("PRETHIRD_PUBLIC_MAX_CONCURRENT", "10")
    async with TestClient(TestServer(make_app())) as client:
        a, pa = await _offer(client, {"public": True}, {"CF-Connecting-IP": "9.9.9.9"})
        b, pb = await _offer(client, {"public": True}, {"CF-Connecting-IP": "9.9.9.9"})
        c, pc_ = await _offer(client, {"public": True}, {"CF-Connecting-IP": "8.8.8.8"})
        assert a.status == 200
        assert b.status == 429 and (await b.json())["error"] == "rate_limited"
        assert c.status == 200
        for p in (pa, pb, pc_):
            await p.close()


@pytest.mark.asyncio
async def test_non_public_offer_unchanged(public_env):
    """public 플래그가 없으면 기존 경로 그대로 — 공개 bundle 을 부르지 않는다."""
    async with TestClient(TestServer(make_app())) as client:
        resp, pc = await _offer(client)
        assert resp.status == 200
        assert public_env == []
        await pc.close()


# ── CORS · iframe ──────────────────────────────────────────────────────────

@pytest.mark.asyncio
async def test_cors_preflight_allowed_origin():
    async with TestClient(TestServer(make_app())) as client:
        r = await client.options("/offer", headers={
            "Origin": ORIGIN, "Access-Control-Request-Method": "POST"})
        assert r.status == 204
        assert r.headers["Access-Control-Allow-Origin"] == ORIGIN


@pytest.mark.asyncio
async def test_cors_rejects_other_origin():
    async with TestClient(TestServer(make_app())) as client:
        r = await client.options("/offer", headers={
            "Origin": "https://evil.example", "Access-Control-Request-Method": "POST"})
        assert "Access-Control-Allow-Origin" not in r.headers
        h = await client.get("/healthz", headers={"Origin": "https://evil.example"})
        assert "Access-Control-Allow-Origin" not in h.headers


@pytest.mark.asyncio
async def test_cors_header_on_get():
    async with TestClient(TestServer(make_app())) as client:
        h = await client.get("/healthz", headers={"Origin": "https://xrun.run"})
        assert h.headers["Access-Control-Allow-Origin"] == "https://xrun.run"


@pytest.mark.asyncio
async def test_public_page_frame_ancestors(monkeypatch):
    monkeypatch.delenv("PRETHIRD_PUBLIC_ORIGINS", raising=False)
    async with TestClient(TestServer(make_app())) as client:
        r = await client.get("/public/call")
        assert r.status == 200
        csp = r.headers["Content-Security-Policy"]
        assert "frame-ancestors" in csp
        assert "https://www.xrun.run" in csp and "https://xrun.run" in csp
        assert "<html" in (await r.text()).lower()


@pytest.mark.asyncio
async def test_public_info(public_env, monkeypatch):
    monkeypatch.setenv("PRETHIRD_PUBLIC_MAX_SEC", "300")
    async with TestClient(TestServer(make_app())) as client:
        r = await client.get("/public/info")
        assert r.status == 200
        assert await r.json() == {"enabled": True, "name": "윤정", "username": "yunjeong_4656",
                                  "description": "안녕하세요", "imageUrl": "https://x.test/f/1",
                                  "maxSec": 300}


def test_public_profile_drops_non_https_image():
    b = {"profile": {"name": "a", "imageUrl": "javascript:alert(1)"}}
    assert public_call.public_profile(b)["imageUrl"] is None
    assert public_call.public_profile(None) == {
        "name": None, "username": None, "description": None, "imageUrl": None}


# ── 홈페이지 CF Pages 미리보기 출처 ────────────────────────────────────────────

@pytest.mark.parametrize("origin,ok", [
    ("https://site-x.example.invalid", True),
    ("https://site-x.example.invalid", True),
    ("https://site-x.example.invalid", True),
    ("https://site-x.example.invalid", True),
    ("https://site-x.example.invalid", False),          # 하위 도메인 한 단계만
    ("https://site-x.example.invalid", False),          # 접미 붙여 속이기
    ("https://site-x.example.invalid.evil.com", False),
    ("http://site-x.example.invalid", False),       # http 불가
    ("https://-site-x.example.invalid", False),
    ("https://www.xrun.run", True),
    ("", False),
])
def test_origin_allowed_preview(monkeypatch, origin, ok):
    monkeypatch.delenv("PRETHIRD_PUBLIC_ORIGINS", raising=False)
    assert public_call.origin_allowed(origin) is ok


@pytest.mark.asyncio
async def test_preview_origin_cors_and_frame_ancestors(monkeypatch):
    monkeypatch.delenv("PRETHIRD_PUBLIC_ORIGINS", raising=False)
    o = "https://site-x.example.invalid"
    async with TestClient(TestServer(make_app())) as client:
        r = await client.options("/offer", headers={"Origin": o, "Access-Control-Request-Method": "POST"})
        assert r.status == 204 and r.headers["Access-Control-Allow-Origin"] == o
        page = await client.get("/public/call")
        assert "https://*.site-x.example.invalid" in page.headers["Content-Security-Policy"]


# ── 통화 페이지: 마이크 권한은 통화당 한 번만 ───────────────────────────────
# 음성인식(SpeechRecognition)은 턴마다 껐다 켜진다. 열어 둔 마이크가 없으면 사파리 등은
# 켤 때마다 권한을 다시 묻는다 → 통화 시작 때 getUserMedia 로 한 번 잡고 끝날 때 놓는다.
def _call_page_script():
    html = (pathlib.Path(__file__).resolve().parents[1] / "static" / "public_call.html").read_text(encoding="utf-8")
    return html.split("<script>", 1)[1].split("</script>", 1)[0]


def _fn_body(src, name):
    start = src.index(f"function {name}(")
    depth, i = 0, src.index("{", start)
    for j in range(i, len(src)):
        depth += {"{": 1, "}": -1}.get(src[j], 0)
        if depth == 0:
            return src[i:j + 1]
    raise AssertionError(f"{name} 끝을 못 찾음")


def test_call_page_holds_mic_once_per_call():
    js = _call_page_script()
    start = _fn_body(js, "startCall")
    assert "holdMic(" in start, "통화 시작 때 마이크를 한 번 잡아야 한다"
    hold = _fn_body(js, "holdMic")
    assert "getUserMedia" in hold
    # 턴마다 다시 잡지 않는다: 음성인식 재시작 경로에서는 getUserMedia 를 부르지 않는다
    for name in ("startRec", "resumeListening", "makeRec"):
        assert "getUserMedia" not in _fn_body(js, name)


def test_call_page_releases_mic_on_teardown():
    js = _call_page_script()
    assert "releaseMic(" in _fn_body(js, "teardown")
    assert ".stop()" in _fn_body(js, "releaseMic")
