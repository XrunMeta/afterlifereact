#!/bin/bash
# 설정 화면 표시값 리포트 실행기 (AFL-1112)
# 기기에서 실제값을 읽어 Maestro 플로우에 넘긴다. 읽기 전용.
#   ./run-settings-report.sh [adb 시리얼]
set -euo pipefail
PKG=run.xrun.afterlifeRN
SERIAL="${1:-$(adb devices | perl -ne 'print "$1\n" if /^(\S+)\s+device$/' | head -1)}"
[ -n "$SERIAL" ] || { echo "연결된 기기가 없습니다 (adb devices)"; exit 2; }
PKGINFO="$(adb -s "$SERIAL" shell dumpsys package "$PKG")"
VERSION_NAME="$(printf '%s' "$PKGINFO" | perl -ne 'if(/versionName=(\S+)/){print $1; exit}')"
VERSION_CODE="$(printf '%s' "$PKGINFO" | perl -ne 'if(/versionCode=(\d+)/){print $1; exit}')"
NOTI_GRANTED="$(printf '%s' "$PKGINFO" | perl -ne 'if(/POST_NOTIFICATIONS: granted=(\w+)/){print $1; exit}')"
[ -n "$VERSION_NAME" ] || { echo "$PKG 가 기기에 설치돼 있지 않습니다"; exit 2; }
echo "기기=$SERIAL  패키지 v$VERSION_NAME ($VERSION_CODE)  OS 알림 권한=$NOTI_GRANTED"
cd "$(dirname "$0")"
exec maestro --device "$SERIAL" test settings-report.yaml \
  -e VERSION_NAME="$VERSION_NAME" -e VERSION_CODE="$VERSION_CODE" -e NOTI_GRANTED="${NOTI_GRANTED:-false}" \
  --test-output-dir "${MAESTRO_OUT:-/tmp/afl-maestro-out}"
