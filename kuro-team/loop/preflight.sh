#!/usr/bin/env bash
# 루프 세션 진입 가드 (workflow.md § 세션 착수 프로토콜)
# 사용: preflight.sh <repo_dir>   — 미충족 항목 있으면 exit 1
set -u
REPO="${1:-.}"
cd "$REPO" 2>/dev/null || { echo "✗ repo 경로 없음: $REPO"; exit 1; }
fail=0

echo "== 1. 열린 preview PR =="
if command -v gh >/dev/null 2>&1; then
  gh pr list --state open --base preview 2>/dev/null \
    && echo "  → 타 PR 있으면 로컬 머지 후 ヒズキ 확인" || echo "  (gh 조회 실패/원격없음 — 수동 확인)"
else
  echo "  ✗ gh 미설치 — 수동 확인 필요"; fail=1
fi

echo "== 2. 로컬 dev 가동(API·웹·DB 포트) =="
ports="${LOOP_DEV_PORTS:-8787}"
for p in $ports; do
  if lsof -nP -iTCP:"$p" -sTCP:LISTEN >/dev/null 2>&1; then echo "  ✓ :$p LISTEN"; else echo "  ✗ :$p 미가동"; fail=1; fi
done

echo "== 3. DB sync 안내 =="
echo "  → 타인 PR 머지 직후라면 'pnpm dev:db:sync' 실행 권장"

[ "$fail" -eq 0 ] && echo "PREFLIGHT: OK" || echo "PREFLIGHT: 미충족 항목 있음(위 ✗)"
exit "$fail"
