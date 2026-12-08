#!/bin/bash
# 환경 게이트 (AFL-1112): 쓰기 플로우 전에 "앱이 로컬 API 를 부르는가" 를 확인한다.
# preview·운영 API 는 같은 운영 DB 를 본다 — 여기서 막지 않으면 실제 데이터를 건드린다.
#   1. 로컬 API(8789)가 떠 있는가   2. 기기 → 맥 포트 연결(adb reverse)이 있는가
#   3. Metro 가 서빙하는 번들 안의 API 주소가 localhost:8789 인가 (소스가 아니라 산출물을 읽는다)
set -euo pipefail
SERIAL="$1"; API_PORT="${API_PORT:-8789}"; METRO_PORT="${METRO_PORT:-8081}"
nc -z 127.0.0.1 "$API_PORT" 2>/dev/null || { echo "❌ 로컬 API 가 $API_PORT 에 없다 → cd afterlifeapi && npx wrangler dev --port $API_PORT --ip 127.0.0.1"; exit 2; }
adb -s "$SERIAL" reverse --list | grep -q "tcp:$API_PORT tcp:$API_PORT" || adb -s "$SERIAL" reverse "tcp:$API_PORT" "tcp:$API_PORT" >/dev/null
adb -s "$SERIAL" reverse --list | grep -q "tcp:$METRO_PORT tcp:$METRO_PORT" || adb -s "$SERIAL" reverse "tcp:$METRO_PORT" "tcp:$METRO_PORT" >/dev/null
BUNDLE="$(mktemp)"; trap 'rm -f "$BUNDLE"' EXIT
node -e '
const http=require("http"),fs=require("fs");
http.get(`http://127.0.0.1:${process.argv[1]}/index.bundle?platform=android&dev=true`,r=>{
  const w=fs.createWriteStream(process.argv[2]); r.pipe(w); w.on("finish",()=>process.exit(r.statusCode===200?0:3));
}).on("error",()=>process.exit(4));' "$METRO_PORT" "$BUNDLE" || { echo "❌ Metro($METRO_PORT)에서 번들을 받지 못했다 — Metro 가 떠 있는지 확인"; exit 2; }
# dev 번들은 env 를 인라인하지 않고 process.env 정의 블록에 싣는다 — 그 블록의 값을 본다(주석·죽은 상수에 속지 않게)
grep -Eq "\"EXPO_PUBLIC_API_BASE\": *\{[^}]*value: *\"http://localhost:$API_PORT\"" "$BUNDLE" || { echo "❌ Metro 번들의 API 주소가 로컬이 아니다 → EXPO_PUBLIC_API_BASE=http://localhost:$API_PORT npx expo start --dev-client --port $METRO_PORT -c"; exit 2; }
echo "✅ 환경 게이트: 로컬 API $API_PORT · adb reverse · 번들 API 주소 = localhost:$API_PORT"
