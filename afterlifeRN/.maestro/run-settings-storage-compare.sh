#!/bin/bash
# 설정 화면 표시값 ↔ 앱 저장 정보(AsyncStorage) ↔ OS 설정 대조 (AFL-1112)
#
# dev(debuggable) 빌드 전용 — 스토어 빌드는 앱 저장소를 밖에서 읽을 수 없다.
# 읽기 전용이다. 아무 값도 바꾸지 않는다.
#
# 【검증함】   화면이 "기기가 가진 값" 을 그대로 보여주는가 (같은 소스, 다른 경로)
#   1. 버전 표기              ↔ 패키지 관리자 versionName / versionCode
#   2. 알림 마스터 스위치      ↔ OS 알림 권한(POST_NOTIFICATIONS)
#   3. 알림 항목 스위치 7종    ↔ AsyncStorage `@notif_pref:<key>` AND OS 권한
#   4. 언어 선택 표시          ↔ AsyncStorage `afterlife_app_language`
# 【확인 못 함】 저장된 값 자체가 옳은가 — 서버 DB 와의 대조는 하지 않는다.
#   알림 항목은 화면 진입 시 서버 값으로 저장소를 덮어쓰므로, 저장소는 "화면에 들어간 뒤" 읽는다.
#   그래서 3번은 "서버 응답 → 저장 → 표시" 가 서로 어긋나지 않는지를 보는 일치 검사다.
#
#   ./run-settings-storage-compare.sh [adb 시리얼]
set -euo pipefail
PKG=run.xrun.afterlifeRN
HERE="$(cd "$(dirname "$0")" && pwd)"
SERIAL="${1:-$(adb devices | perl -ne 'print "$1\n" if /^(\S+)\s+device$/' | head -1)}"
[ -n "$SERIAL" ] || { echo "연결된 기기가 없습니다 (adb devices)"; exit 2; }
OUT="${MAESTRO_OUT:-/tmp/afl-maestro-out}"
GEN="$(mktemp -d)"; trap 'rm -rf "$GEN"' EXIT
PREF_KEYS="messages newFollower followingActivity reactions intimacy moderation promotions"

PKGINFO="$(adb -s "$SERIAL" shell dumpsys package "$PKG")"
VERSION_NAME="$(printf '%s' "$PKGINFO" | perl -ne 'if(/versionName=(\S+)/){print $1; exit}')"
VERSION_CODE="$(printf '%s' "$PKGINFO" | perl -ne 'if(/versionCode=(\d+)/){print $1; exit}')"
[ -n "$VERSION_NAME" ] || { echo "$PKG 가 기기에 설치돼 있지 않습니다"; exit 2; }
printf '%s' "$PKGINFO" | grep -q 'DEBUGGABLE' || { echo "debuggable 빌드가 아닙니다 — 저장 정보를 읽을 수 없습니다(스토어 빌드는 run-settings-report.sh 사용)"; exit 2; }
echo "기기=$SERIAL  패키지 v$VERSION_NAME ($VERSION_CODE)"

# Maestro 의 launchApp 은 기본으로 모든 권한을 허용해 버린다(실측: pm revoke 해 둔 권한이 기동과 함께 되살아났다).
# 그래서 (가) 권한 상태는 launchApp 에서 명시하고 (나) OS 권한은 앱이 뜬 "뒤" 에 읽는다.
#   NOTI=allow(기본) | deny  — deny 로 주면 "OS 알림 꺼짐" 상태를 만든다
NOTI="${NOTI:-allow}"

# ── 1단계: 설정 → 버전 확인 → 알림 설정 화면까지 이동 ─────────────────────────
cat > "$GEN/01-navigate.yaml" <<EOF
appId: $PKG
name: "설정 대조 1/2 — 버전 표기 확인 후 알림 설정으로 이동"
---
- launchApp:
    clearState: false
    permissions:
      notifications: $NOTI
# 권한이 꺼져 있으면 앱이 기동 때 시스템 권한 창을 다시 띄운다 — 거부를 눌러 지나간다(허용 상태면 건너뜀)
- extendedWaitUntil:
    visible: "허용 안함"
    timeout: 15000
    optional: true
- runFlow:
    when:
      visible: "허용 안함"
    commands:
      - tapOn: "허용 안함"
- extendedWaitUntil:
    visible:
      id: "tab-clones"
    timeout: 60000
    label: "하단 탭이 보이지 않는다 — 로그인이 풀렸거나, 번들이 testID 부착 전 것이다(Metro 확인)"
- tapOn:
    id: "tab-clones"
- extendedWaitUntil:
    visible:
      id: "dashboard-settings-button"
    timeout: 45000
    label: "내 클론 대시보드에 도달하지 못했다"
- tapOn:
    id: "dashboard-settings-button"
- extendedWaitUntil:
    visible:
      id: "settings-version-label"
    timeout: 20000
    label: "설정 첫 화면(버전 표기)이 그려지지 않았다"
- takeScreenshot: 01-설정-목록
- assertVisible:
    id: "settings-version-label"
    text: "v$VERSION_NAME \\\\($VERSION_CODE\\\\)"
    label: "버전 표기가 설치된 패키지(v$VERSION_NAME / $VERSION_CODE)와 다르다"
- tapOn:
    id: "settings-home-row-notifications"
- extendedWaitUntil:
    visible:
      id: "notification-settings-pref-switch-promotions"
    timeout: 20000
    label: "알림 설정 화면이 그려지지 않았다"
# 서버 값이 내려와 저장소를 덮어쓸 시간을 준다 — 이후 실행기가 저장소를 읽는다
- waitForAnimationToEnd:
    timeout: 5000
EOF
( cd "${SHOT_DIR:-$GEN}" && maestro --device "$SERIAL" test "$GEN/01-navigate.yaml" --test-output-dir "$OUT" )

# ── OS 권한·저장소 읽기 (알림 화면 진입 이후) ─────────────────────────────────
sleep 3
GRANTED="$(adb -s "$SERIAL" shell dumpsys package "$PKG" | perl -ne 'if(/POST_NOTIFICATIONS: granted=(\w+)/){print $1; exit}')"
GRANTED="${GRANTED:-false}"
echo "OS 알림 권한(앱 기동 후)=$GRANTED"
LANG_STORED="$("$HERE/read-app-storage.sh" "$SERIAL" afterlife_app_language || true)"
echo "저장소: afterlife_app_language=[${LANG_STORED:-(없음)}]"

# ── 2단계: 스위치·언어 판정 플로우 생성 ───────────────────────────────────────
# 변이 확인용: INVERT_EXPECT=1 이면 마스터 스위치 기대값을 뒤집는다 — 이때는 반드시 실패해야 한다
MASTER_EXP="$GRANTED"
if [ "${INVERT_EXPECT:-0}" = "1" ]; then if [ "$GRANTED" = "true" ]; then MASTER_EXP=false; else MASTER_EXP=true; fi; fi
{
cat <<EOF
appId: $PKG
name: "설정 대조 2/2 — 알림 스위치·언어 ↔ 저장소·OS"
---
- assertVisible:
    id: "notification-settings-master-switch"
    checked: $MASTER_EXP
    label: "알림 마스터 스위치가 기대값($MASTER_EXP · OS 권한 granted=$GRANTED)과 다르다"
EOF
for k in $PREF_KEYS; do
  V="$("$HERE/read-app-storage.sh" "$SERIAL" "@notif_pref:$k" || true)"
  # 키가 없으면 앱 기본값은 켜짐. 표시값 = 저장값 AND OS 권한
  if [ "${V:-1}" = "1" ] && [ "$GRANTED" = "true" ]; then EXP=true; else EXP=false; fi
  echo "저장소: @notif_pref:$k=[${V:-(없음)}] → 기대 표시 $EXP" >&2
  cat <<EOF
- scrollUntilVisible:
    element:
      id: "notification-settings-pref-switch-$k"
    direction: DOWN
    timeout: 10000
- assertVisible:
    id: "notification-settings-pref-switch-$k"
    checked: $EXP
    label: "알림 항목 '$k' 스위치가 저장값([${V:-없음}]) AND OS 권한($GRANTED) = $EXP 과 다르다"
EOF
done
cat <<EOF
- takeScreenshot: 02-알림-설정
- back
- tapOn:
    id: "settings-home-row-app"
- extendedWaitUntil:
    visible:
      id: "language-settings-row-ko"
    timeout: 20000
    label: "언어 설정 화면이 그려지지 않았다"
- takeScreenshot: 03-언어-설정
EOF
if [ -n "$LANG_STORED" ]; then
cat <<EOF
- assertVisible:
    id: "language-settings-selected-$LANG_STORED"
    label: "언어 선택 표시가 저장값(afterlife_app_language=$LANG_STORED)과 다르다"
EOF
else
  echo "⚠️ afterlife_app_language 가 저장소에 없다(기기 언어를 따라가는 상태) — 언어 선택 대조는 건너뛴다" >&2
fi
cat <<EOF
- back
- back
EOF
} > "$GEN/02-assert.yaml"
( cd "${SHOT_DIR:-$GEN}" && maestro --device "$SERIAL" test "$GEN/02-assert.yaml" --test-output-dir "$OUT" )
