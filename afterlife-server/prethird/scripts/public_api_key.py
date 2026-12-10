"""공개 통화 API 키 발급·회수.

키 원문은 이 명령의 출력에만 나온다. 파일에는 sha256 만 저장한다.
  PRETHIRD_PUBLIC_KEYS_FILE 이 저장 위치다.

  python public_api_key.py issue --name homepage --origins https://www.xrun.run,https://xrun.run
  python public_api_key.py revoke --key afk_live_...
"""
from __future__ import annotations

import argparse
import os
import sys

from public_api import reset_store, store

def main(argv: list[str]) -> int:
    p = argparse.ArgumentParser(description="공개 통화 API 키")
    sub = p.add_subparsers(dest="cmd", required=True)

    issue = sub.add_parser("issue")
    issue.add_argument("--name", required=True)
    issue.add_argument("--origins", required=True, help="쉼표로 구분한 허용 출처")
    issue.add_argument("--max-concurrent", type=int, default=None)
    issue.add_argument("--ip-per-hour", type=int, default=None)

    revoke = sub.add_parser("revoke")
    revoke.add_argument("--key", required=True, help="발급했던 키 원문")

    args = p.parse_args(argv)
    if not os.environ.get("PRETHIRD_PUBLIC_KEYS_FILE", "").strip():
        print("PRETHIRD_PUBLIC_KEYS_FILE 이 필요합니다", file=sys.stderr)
        return 2
    reset_store()
    if args.cmd == "issue":
        origins = [o.strip() for o in args.origins.split(",") if o.strip()]
        raw = store().issue(
            args.name, origins,
            max_concurrent=args.max_concurrent, ip_per_hour=args.ip_per_hour,
        )
        print(raw)
        return 0
    if store().revoke(args.key):
        print("revoked")
        return 0
    print("없는 키이거나 이미 회수됐습니다", file=sys.stderr)
    return 1

if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
