#!/bin/bash
# 연결된 기기 전부에서 화면 검사(screen-audit.mjs)를 동시에 돌린다 (AFL-1112)
#
#   ./run-screen-audit-all.sh            연결된 기기 전부
#   ./run-screen-audit-all.sh --dry      무엇을 돌릴지만 보여 준다
#   STAGGER_SEC=30 ./run-screen-audit-all.sh   기기 간 시작 간격(기본 25초)
#
# - 결과 폴더 이름은 아래 표(하드웨어 시리얼 → 모델명_이름_자산번호)에서 정한다.
#   무선 디버깅의 adb 시리얼은 네트워크마다 바뀌지만 하드웨어 시리얼(ro.serialno)은 그대로다.
#   표에 없는 기기는 "<모델>_<하드웨어 시리얼>" 로 만든다. 새 기기는 표에 한 줄 추가한다.
# - 모든 기기가 맥의 같은 로컬 API 로 들어가 서버에는 한 IP 로 보인다(익명 요청 분당 60회 제한).
#   그래서 기기 순번 × STAGGER_SEC 만큼 시작을 늦춘다(가입 구간이 겹치지 않게).
# - 실행 전 ./assert-local-api.sh 가 기기마다 통과해야 한다(여기서 먼저 돌린다).
# - 폰은 잠금 해제 + 화면 켜짐 유지 상태여야 한다(잠금 화면이면 로그인 화면을 못 찾는다).
set -uo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
# e2e-automation/local-env.sh up 이 만든 E2E DB 를 가리킨다(인증코드를 그 DB 에서 읽는다)
ENVF="$HERE/../../afterlifeapi/.wrangler/e2e/env.sh"
if [ -f "$ENVF" ]; then . "$ENVF"; else echo "⚠️ $ENVF 가 없다 — 먼저 e2e-automation/local-env.sh up (없으면 개발용 로컬 DB 를 쓴다)"; fi
STAGGER_SEC="${STAGGER_SEC:-25}"
DRY=0; [ "${1:-}" = "--dry" ] && DRY=1

name_for() { # <하드웨어 시리얼> <모델>
  case "$1" in
    R3CX70AB07X) echo "SM-F741N_갤럭시Z플립6" ;;
    R3CY207499Z) echo "SM-S936N_갤럭시S25플러스_A-SA-073" ;;
    R3CY10WM12E) echo "SM-S938N_갤럭시S25울트라_A-SA-074" ;;
    R3KL20F8YKR) echo "SM-S947N_갤럭시S26플러스_A-SA-080" ;;
    29144292)    echo "2312DRA50G_RedmiNote13Pro_Z-SA-069" ;;
    *)           echo "${2}_${1}" ;;
  esac
}

SERIALS=$(adb devices | perl -ne 'print "$1\n" if /^(\S+)\s+device$/' | grep -v '_adb-tls-pairing')
[ -n "$SERIALS" ] || { echo "연결된 기기가 없습니다 (adb devices)"; exit 2; }

i=0; PIDS=(); LOGS=()
LOGDIR="$(mktemp -d)"
for S in $SERIALS; do
  HW=$(adb -s "$S" shell getprop ro.serialno | tr -d '\r')
  MODEL=$(adb -s "$S" shell getprop ro.product.model | tr -d '\r')
  NAME=$(name_for "$HW" "$MODEL")
  DELAY=$((i * STAGGER_SEC))
  LOCKED=$(adb -s "$S" shell dumpsys window | grep -c 'isKeyguardShowing=true')
  echo "[$((i+1))] $NAME  (adb $S · 시작 +${DELAY}s$([ "$LOCKED" != 0 ] && echo ' · ⚠️ 잠금 화면 — 풀어야 한다'))"
  if [ "$DRY" = 0 ]; then
    "$HERE/assert-local-api.sh" "$S" >/dev/null || { echo "   ❌ 환경 게이트 실패 — 이 기기는 건너뛴다"; i=$((i+1)); continue; }
    adb -s "$S" shell svc power stayon usb >/dev/null 2>&1
    L="$LOGDIR/$HW.log"; LOGS+=("$L")
    E2E_START_DELAY_SEC="$DELAY" node "$HERE/screen-audit.mjs" "$S" "$NAME" > "$L" 2>&1 &
    PIDS+=($!)
  fi
  i=$((i+1))
done
[ "$DRY" = 1 ] && exit 0

echo "기기 ${#PIDS[@]}대 실행 중… (기기별 로그: $LOGDIR)"
for p in "${PIDS[@]}"; do wait "$p"; done
echo "===== 결과"
for L in "${LOGS[@]}"; do grep -E "끝 —|⚠️ 도달 실패" "$L" | sed 's/^/  /'; done
