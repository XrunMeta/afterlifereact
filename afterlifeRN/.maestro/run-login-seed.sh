#!/bin/bash
# 시드 계정 로그인 실행기 (AFL-1112) — dev 빌드 + 로컬 API 전용
#   ./run-login-seed.sh [adb 시리얼]
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
SERIAL="${1:-$(adb devices | perl -ne 'print "$1\n" if /^(\S+)\s+device$/' | head -1)}"
[ -n "$SERIAL" ] || { echo "연결된 기기가 없습니다"; exit 2; }
"$HERE/assert-local-api.sh" "$SERIAL"
# 로그인 플로우의 전제는 "로그아웃 상태" 다 — 앱 데이터를 비워 만든다(dev 빌드의 로컬 상태만 지워진다)
adb -s "$SERIAL" shell pm clear run.xrun.afterlifeRN >/dev/null
cd "${SHOT_DIR:-$HERE}"   # takeScreenshot 은 현재 폴더에 떨어진다 — 기기별 결과 폴더를 SHOT_DIR 로 받는다
maestro --device "$SERIAL" test "$HERE/login-seed.yaml" \
  -e EMAIL="${E2E_EMAIL:-e2e-user@afterlife.test}" -e PASSWORD="${E2E_PASSWORD:-E2eTest1}" \
  --test-output-dir "${MAESTRO_OUT:-/tmp/afl-maestro-out}"
# 로그인 결과가 기기 저장소에 남았는가 (값은 출력하지 않는다)
KEYS="$("$HERE/read-app-storage.sh" "$SERIAL")"
for k in '@afterlifeRN/auth/accessToken' '@afterlifeRN/auth/refreshToken' '@afterlifeRN/auth/apiUserCache'; do
  printf '%s\n' "$KEYS" | grep -qF "$k|" || { echo "❌ 로그인했는데 저장소에 $k 가 없다"; exit 1; }
done
EMAIL_STORED="$("$HERE/read-app-storage.sh" "$SERIAL" '@afterlifeRN/auth/lastEmail')"
[ "$EMAIL_STORED" = "${E2E_EMAIL:-e2e-user@afterlife.test}" ] || { echo "❌ 저장된 lastEmail([$EMAIL_STORED])이 로그인한 이메일과 다르다"; exit 1; }
echo "✅ 저장소 확인: 토큰 2종·사용자 캐시 존재, lastEmail 일치"
