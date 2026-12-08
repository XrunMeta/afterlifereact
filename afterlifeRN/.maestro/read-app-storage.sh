#!/bin/bash
# 앱 저장 정보(AsyncStorage) 읽기 — dev(debuggable) 빌드 전용 (AFL-1112)
# 스토어 빌드는 run-as 가 막혀 읽을 수 없다.
#   ./read-app-storage.sh [adb 시리얼]            키 목록 + 값 길이 (값은 출력하지 않는다)
#   ./read-app-storage.sh [adb 시리얼] <키>       그 키의 값 (토큰 키는 거부)
set -euo pipefail
PKG=run.xrun.afterlifeRN
SERIAL="${1:-$(adb devices | perl -ne 'print "$1\n" if /^(\S+)\s+device$/' | head -1)}"
KEY="${2:-}"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
adb -s "$SERIAL" exec-out run-as "$PKG" cat databases/RKStorage > "$TMP/RKStorage" \
  || { echo "저장소를 읽지 못했습니다 — debuggable 빌드가 아니거나 앱이 설치돼 있지 않습니다"; exit 2; }
# WAL/저널이 남아 있으면 최신 쓰기가 본 파일에 없을 수 있다 — 함께 가져온다
for ext in -journal -wal -shm; do
  adb -s "$SERIAL" exec-out run-as "$PKG" cat "databases/RKStorage$ext" > "$TMP/RKStorage$ext" 2>/dev/null || rm -f "$TMP/RKStorage$ext"
  [ -s "$TMP/RKStorage$ext" ] || rm -f "$TMP/RKStorage$ext"
done
if [ -z "$KEY" ]; then
  sqlite3 "$TMP/RKStorage" "SELECT key, length(value) FROM catalystLocalStorage ORDER BY key;"
else
  case "$KEY" in *Token*|*token*) echo "토큰 값은 출력하지 않습니다"; exit 3;; esac
  sqlite3 "$TMP/RKStorage" "SELECT value FROM catalystLocalStorage WHERE key='${KEY//\'/\'\'}';"
fi
