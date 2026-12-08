#!/bin/bash
# 기기 1대에 대해 플로우를 차례로 돌리고, 결과(스크린샷·로그)를 기기별 폴더에 남긴다 (AFL-1112)
#   ./run-device.sh <adb 시리얼> <결과 폴더 이름>
# 결과: e2e-automation/screenshots/<결과 폴더 이름>/<실행시각>/{login,settings}/…png + run.log + summary.txt
# dev 빌드 + 로컬 API 전용 (로그인 플로우가 앱 데이터를 비우고 시드 계정으로 로그인한다)
# 여러 기기는 이 스크립트를 기기마다 동시에 띄우면 병렬로 돈다.
set -uo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
SERIAL="$1"; NAME="$2"
ROOT="$(cd "$HERE/../.." && pwd)/e2e-automation/screenshots/$NAME/$(date '+%Y%m%d-%H%M')"
mkdir -p "$ROOT/login" "$ROOT/settings"
PKG=run.xrun.afterlifeRN
{
  echo "기기: $NAME ($SERIAL)"
  echo "모델: $(adb -s "$SERIAL" shell getprop ro.product.model | tr -d '\r') · Android $(adb -s "$SERIAL" shell getprop ro.build.version.release | tr -d '\r') · $(adb -s "$SERIAL" shell wm size | tail -1 | tr -d '\r')"
  echo "앱: $(adb -s "$SERIAL" shell dumpsys package $PKG | perl -ne 'if(/versionName=(\S+)/){$n=$1} if(/versionCode=(\d+)/){$c=$1} END{print "v$n ($c)"}')"
  echo "실행: $(date '+%Y-%m-%d %H:%M KST')"
} > "$ROOT/summary.txt"

run() { # run <라벨> <폴더> <명령…>
  local label="$1" dir="$2" ok=1; shift 2
  echo "===== $label" | tee -a "$ROOT/run.log"
  SHOT_DIR="$ROOT/$dir" MAESTRO_OUT="$ROOT/$dir/_debug" "$@" >> "$ROOT/run.log" 2>&1 || ok=0
  # Maestro 는 takeScreenshot 결과를 출력 폴더 깊숙이(<시각>/<플로우>/takeScreenshot/) 둔다 — 결과 폴더로 꺼낸다
  find "$ROOT/$dir/_debug" -path '*takeScreenshot*' -name '*.png' -exec cp {} "$ROOT/$dir/" \; 2>/dev/null
  if [ "$ok" = 1 ]; then
    echo "$label: Pass" | tee -a "$ROOT/summary.txt"
    rm -rf "$ROOT/$dir/_debug"   # 성공한 실행의 디버그 산출물은 지운다
  else
    # 실패 시점 화면도 결과 폴더에 꺼내 둔다 (파일명 앞에 실패- 를 붙인다)
    find "$ROOT/$dir/_debug" -path '*screenshots*' -name '*.png' | while read -r f; do cp "$f" "$ROOT/$dir/실패-$(basename "$f")"; done
    echo "$label: Fail (run.log 와 $dir/_debug 참조)" | tee -a "$ROOT/summary.txt"
  fi
}

run "로그인(시드 계정)" login "$HERE/run-login-seed.sh" "$SERIAL"
run "설정 화면 ↔ 저장값 ↔ OS 대조" settings "$HERE/run-settings-storage-compare.sh" "$SERIAL"
echo "결과 폴더: $ROOT"
