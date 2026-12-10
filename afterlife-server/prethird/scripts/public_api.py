"""공개 통화 API 키와 1회용 세션 토큰.

키 원문은 발급 응답에만 나오고 저장소에는 sha256만 남긴다.
세션 토큰은 HMAC이라 파일에 키를 두지 않고, 1회 사용 여부만 프로세스 메모리에 둔다.
키 파일은 요청마다 다시 읽어서 재시작 없이 회수가 반영된다.
"""
from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import secrets
import time
from typing import Optional

KEY_PREFIX = "afk_live_"
TOKEN_PREFIX = "pst_"
DEFAULT_TTL_SEC = 300

def _b64(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).decode().rstrip("=")

def _b64decode(text: str) -> bytes:
    pad = "=" * (-len(text) % 4)
    return base64.urlsafe_b64decode(text + pad)

def hash_key(raw: str) -> str:
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()

def token_secret() -> str:
    return (
        os.environ.get("PRETHIRD_PUBLIC_TOKEN_SECRET", "").strip()
        or os.environ.get("ORCH_SECRET", "").strip()
    )

class KeyStore:
    def __init__(self, path: str):
        self.path = path
        self._used: dict[str, int] = {}

    def _read(self) -> list[dict]:
        if not self.path or not os.path.isfile(self.path):
            return []
        try:
            data = json.loads(open(self.path, encoding="utf-8").read())
        except (OSError, json.JSONDecodeError):
            return []
        rows = data.get("keys") if isinstance(data, dict) else None
        return [r for r in rows or [] if isinstance(r, dict) and r.get("hash")]

    def _write(self, rows: list[dict]) -> None:
        if not self.path:
            raise RuntimeError("PRETHIRD_PUBLIC_KEYS_FILE 이 없습니다")
        parent = os.path.dirname(self.path)
        if parent:
            os.makedirs(parent, exist_ok=True)
        tmp = self.path + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump({"keys": rows}, f, ensure_ascii=False, indent=2)
        os.replace(tmp, self.path)

    def issue(
        self,
        name: str,
        origins: list[str],
        *,
        max_concurrent: Optional[int] = None,
        ip_per_hour: Optional[int] = None,
    ) -> str:
        raw = KEY_PREFIX + secrets.token_urlsafe(32)
        row = {
            "hash": hash_key(raw),
            "name": name,
            "origins": [o.rstrip("/") for o in origins if o],
            "active": True,
            "max_concurrent": max_concurrent,
            "ip_per_hour": ip_per_hour,
            "created_at": int(time.time()),
        }
        rows = self._read()
        rows.append(row)
        self._write(rows)
        return raw

    def revoke(self, raw_or_hash: str) -> bool:
        target = raw_or_hash.strip()
        if target.startswith(KEY_PREFIX):
            target = hash_key(target)
        rows = self._read()
        hit = False
        for row in rows:
            if row.get("hash") == target and row.get("active", True):
                row["active"] = False
                row["revoked_at"] = int(time.time())
                hit = True
        if hit:
            self._write(rows)
        return hit

    def authenticate(self, raw: str) -> Optional[dict]:
        if not raw.startswith(KEY_PREFIX):
            return None
        digest = hash_key(raw)
        for row in self._read():
            if row.get("hash") == digest and row.get("active", True):
                return row
        return None

    def mint_session(self, key_id: str, origins: list[str], *, ttl: int = DEFAULT_TTL_SEC,
                     max_concurrent: Optional[int] = None, ip_per_hour: Optional[int] = None) -> str:
        secret = token_secret()
        if not secret:
            raise RuntimeError("세션 토큰 비밀이 없습니다")
        payload = {
            "kid": key_id,
            "ori": [o.rstrip("/") for o in origins],
            "exp": int(time.time()) + int(ttl),
            "jti": secrets.token_hex(8),
            "mc": max_concurrent,
            "ip": ip_per_hour,
        }
        body = _b64(json.dumps(payload, separators=(",", ":")).encode("utf-8"))
        sig = hmac.new(secret.encode("utf-8"), body.encode("utf-8"), hashlib.sha256).hexdigest()
        return TOKEN_PREFIX + body + "." + sig

    def _session_payload(self, token: str) -> Optional[dict]:
        secret = token_secret()
        if not secret or not token.startswith(TOKEN_PREFIX) or "." not in token:
            return None
        body, sig = token[len(TOKEN_PREFIX):].split(".", 1)
        expect = hmac.new(secret.encode("utf-8"), body.encode("utf-8"), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(expect, sig):
            return None
        try:
            payload = json.loads(_b64decode(body))
        except (ValueError, json.JSONDecodeError):
            return None
        if int(payload.get("exp") or 0) < int(time.time()):
            return None
        if not payload.get("jti"):
            return None
        return payload

    def peek_session(self, token: str) -> Optional[dict]:
        payload = self._session_payload(token)
        if not payload:
            return None
        jti = str(payload.get("jti") or "")
        if self._used.get(jti):
            return None
        return payload

    def consume_session(self, token: str) -> Optional[dict]:
        payload = self.peek_session(token)
        if not payload:
            return None
        self._used[str(payload["jti"])] = int(time.time())
        self._gc_used()
        return payload

    def _gc_used(self) -> None:
        cutoff = int(time.time()) - 3600
        for jti, ts in list(self._used.items()):
            if ts < cutoff:
                self._used.pop(jti, None)

_store: Optional[KeyStore] = None

def store() -> KeyStore:
    global _store
    path = os.environ.get("PRETHIRD_PUBLIC_KEYS_FILE", "").strip()
    if _store is None or _store.path != path:
        _store = KeyStore(path)
    return _store

def reset_store() -> None:
    global _store
    _store = None

def origin_matches(origin: str, allowed: list[str]) -> bool:
    origin = (origin or "").rstrip("/")
    if not origin:
        return True
    if "*" in allowed:
        return True
    for item in allowed:
        item = (item or "").rstrip("/")
        if not item:
            continue
        if origin == item:
            return True
        # https:
        if "://*." in item:
            scheme, host = item.split("://*.", 1)
            if origin.startswith(scheme + "://") and origin.endswith("." + host):
                label = origin[len(scheme) + 3: -(len(host) + 1)]
                if label and "." not in label:
                    return True
    return False
