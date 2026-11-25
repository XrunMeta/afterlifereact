"""공개 웹 채팅(/public/chat) — IP 레이트·clone_id 고정·SSE·disabled·400 케이스."""
import sys
import pathlib
import pytest
from aiohttp.test_utils import TestClient, TestServer

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "scripts"))
import public_call  # noqa: E402
import public_chat  # noqa: E402
import signaling  # noqa: E402
from signaling import make_app  # noqa: E402

ORIGIN = "https://www.xrun.run"

async def _fake_stream(_messages, model=None, temperature=None):
    for tok in ("안녕", "하세요", "!"):
        yield tok

@pytest.fixture
def public_env(monkeypatch):
    monkeypatch.setenv("PRETHIRD_PUBLIC_CLONE_ID", "9252")
    monkeypatch.setenv("PRETHIRD_API_BASE", "https://oth-path.example")
    monkeypatch.setenv("ORCH_SECRET", "s3cret")
    monkeypatch.delenv("PRETHIRD_PUBLIC_CHAT_IP_PER_HOUR", raising=False)

    async def fake_bundle(api, cid, secret):
        return {"personaBundle": {"persona": {"displayName": "윤정"}}}

    monkeypatch.setattr(public_call, "fetch_public_bundle", fake_bundle)
    monkeypatch.setattr(public_chat, "chat_stream", _fake_stream)
    monkeypatch.setattr(public_chat, "bundle_to_messages", lambda b, **k: [{"role": "system", "content": "sys"}])

# ── 순수 함수 ───────────────────────────────────────────────────────────────

def test_normalize_messages_filters_and_truncates(monkeypatch):
    monkeypatch.setenv("PRETHIRD_PUBLIC_CHAT_MAX_INPUT", "10")
    monkeypatch.setenv("PRETHIRD_PUBLIC_CHAT_MAX_TURNS", "3")
    raw = [
        {"role": "system", "content": "무시"},
        {"role": "user", "content": "1"},
        {"role": "user", "content": "2345678901234567890"},  # 10자 자름
        {"role": "assistant", "content": "   "},  # 빈값 제거
        {"role": "user", "content": "마지막"},
    ]
    out = public_chat._normalize_messages(raw)
    # system 제외, 빈값 제외, 마지막 3개만 (max_turns), 그 다음 길이 자름
    assert all(m["role"] in ("user", "assistant") for m in out)
    assert out[-1] == {"role": "user", "content": "마지막"}
    assert any(m["content"] == "2345678901" for m in out)

def test_normalize_messages_empty():
    assert public_chat._normalize_messages(None) == []
    assert public_chat._normalize_messages("nope") == []
    assert public_chat._normalize_messages([]) == []

# ── 엔드포인트 ───────────────────────────────────────────────────────────────

@pytest.mark.asyncio
async def test_chat_disabled_returns_404(monkeypatch):
    monkeypatch.delenv("PRETHIRD_PUBLIC_CLONE_ID", raising=False)
    app = make_app()
    async with TestClient(TestServer(app)) as client:
        resp = await client.post("/public/chat", json={"messages": [{"role": "user", "content": "hi"}]})
        assert resp.status == 404
        assert (await resp.json())["error"] == "public_disabled"

@pytest.mark.asyncio
async def test_chat_rejects_missing_user_message(public_env):
    app = make_app()
    async with TestClient(TestServer(app)) as client:
        resp = await client.post("/public/chat", json={"messages": [{"role": "assistant", "content": "bot"}]})
        assert resp.status == 400
        assert (await resp.json())["error"] == "no_user_message"

@pytest.mark.asyncio
async def test_chat_rejects_invalid_body(public_env):
    app = make_app()
    async with TestClient(TestServer(app)) as client:
        resp = await client.post("/public/chat", data="not json",
                                 headers={"Content-Type": "application/json"})
        assert resp.status == 400

@pytest.mark.asyncio
async def test_chat_success_sse(public_env):
    app = make_app()
    async with TestClient(TestServer(app)) as client:
        resp = await client.post("/public/chat",
                                 json={"messages": [{"role": "user", "content": "안녕"}]},
                                 headers={"Origin": ORIGIN})
        assert resp.status == 200
        assert resp.headers["Content-Type"].startswith("text/event-stream")
        # SSE 응답은 prepare() 가 헤더를 즉시 보내므로 핸들러가 직접 CORS 헤더를
        # 포함해야 한다(미들웨어로는 못 붙음). 2026-11-25 preview/production 사고 회귀 방지.
        assert resp.headers.get("Access-Control-Allow-Origin") == ORIGIN
        assert resp.headers.get("Vary") == "Origin"
        body = await resp.text()
        assert "event: token" in body
        assert "event: done" in body
        assert "안녕" in body

def test_default_public_system_prompt_mentions_core_brands():
    """기본 프롬프트에 윤정·존댓말·XRUN·Afterlife·XFACE 키워드가 들어있어야 한다."""
    sp = public_chat._public_system_prompt()
    for kw in ("윤정", "존댓말", "XRUN", "Afterlife", "XFACE"):
        assert kw in sp, f"missing keyword: {kw}"

def test_public_system_prompt_env_override(monkeypatch):
    monkeypatch.setenv("PRETHIRD_PUBLIC_CHAT_SYSTEM_PROMPT", "CUSTOM PROMPT")
    assert public_chat._public_system_prompt() == "CUSTOM PROMPT"
    monkeypatch.setenv("PRETHIRD_PUBLIC_CHAT_SYSTEM_PROMPT", "   ")  # 공백만 → 폴백
    assert "윤정" in public_chat._public_system_prompt()

@pytest.mark.asyncio
async def test_chat_prepends_public_system_prompt(public_env, monkeypatch):
    """공개 프롬프트가 bundle persona 앞에 끼워져 LLM 에 넘어가는지."""
    captured: list = []

    async def capture_stream(messages, model=None, temperature=None):
        captured.extend(messages)
        for tok in ("ok",):
            yield tok

    monkeypatch.setattr(public_chat, "chat_stream", capture_stream)
    app = make_app()
    async with TestClient(TestServer(app)) as client:
        resp = await client.post("/public/chat",
                                 json={"messages": [{"role": "user", "content": "안녕"}]})
        assert resp.status == 200
        await resp.text()
    system_msgs = [m for m in captured if m["role"] == "system"]
    assert any("윤정" in m["content"] for m in system_msgs), "public prompt not injected"
    # bundle_to_messages fake 는 content="sys" 를 반환 → 두 system 메시지 공존 확인
    assert any(m["content"] == "sys" for m in system_msgs), "bundle persona lost"

@pytest.mark.asyncio
async def test_chat_sse_cors_rejects_unknown_origin(public_env):
    """허용 origin 이 아니면 SSE 응답에 Access-Control-Allow-Origin 이 붙지 않는다."""
    app = make_app()
    async with TestClient(TestServer(app)) as client:
        resp = await client.post("/public/chat",
                                 json={"messages": [{"role": "user", "content": "x"}]},
                                 headers={"Origin": "https://evil.example"})
        assert resp.status == 200
        assert "Access-Control-Allow-Origin" not in resp.headers

@pytest.mark.asyncio
async def test_chat_rate_limit(public_env, monkeypatch):
    monkeypatch.setenv("PRETHIRD_PUBLIC_CHAT_IP_PER_HOUR", "1")
    app = make_app()
    async with TestClient(TestServer(app)) as client:
        payload = {"messages": [{"role": "user", "content": "x"}]}
        r1 = await client.post("/public/chat", json=payload)
        assert r1.status == 200
        r2 = await client.post("/public/chat", json=payload)
        assert r2.status == 429
        assert (await r2.json())["error"] == "rate_limited"

@pytest.mark.asyncio
async def test_chat_bundle_unavailable(public_env, monkeypatch):
    async def none_bundle(*a, **k):
        return None
    monkeypatch.setattr(public_call, "fetch_public_bundle", none_bundle)
    app = make_app()
    async with TestClient(TestServer(app)) as client:
        resp = await client.post("/public/chat",
                                 json={"messages": [{"role": "user", "content": "hi"}]})
        assert resp.status == 503
        assert (await resp.json())["error"] == "bundle_unavailable"

@pytest.mark.asyncio
async def test_chat_cors_options(public_env):
    app = make_app()
    async with TestClient(TestServer(app)) as client:
        resp = await client.options("/public/chat",
                                    headers={"Origin": ORIGIN,
                                             "Access-Control-Request-Method": "POST"})
        assert resp.status == 204
        assert resp.headers["Access-Control-Allow-Origin"] == ORIGIN
        assert "POST" in resp.headers["Access-Control-Allow-Methods"]
