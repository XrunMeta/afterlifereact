#!/usr/bin/env bash
# session-to-md.sh — Claude Code 세션 로그(jsonl)를 사람이 읽는 Markdown 으로 변환
# 용도: 아마네 세션 이관(SESSION-SHARE) — 세션 대화 전체를 md 로 묶어 다른 시스템에 보낼 때
# 2026-11-24 KST · sungjius 지시
#
# 사용법:
#   session-to-md.sh <세션.jsonl> [출력.md] [--max-lines N]
#   세션 로그 위치: ~/.claude/projects/<프로젝트경로를 -로 바꾼 이름>/<세션ID>.jsonl
#
# 동작:
#   - 사용자 발화·어시스턴트 답변·도구 호출·도구 결과를 시간순으로 기록
#   - 긴 도구 결과는 앞/뒤 N줄(기본 60)만 남기고 가운데 생략 표시
#   - 비밀값으로 보이는 패턴과 금지 경로는 [MASKED] 로 가림 (최선 노력 — 보내기 전 사람이 반드시 훑을 것)
#   - 마스킹 건수를 stderr 로 보고
#   - 각자 환경의 비공개 경로는 스크립트 옆 mask-patterns.local.txt (또는 ~/.config/session-to-md/mask-patterns.txt) 에 한 줄씩 정규식으로 적는다
#     (이 스크립트에는 특정 환경의 경로를 적지 않는다 — 다른 사용자에게 그대로 공유 가능)
set -euo pipefail

IN="${1:-}"; OUT="${2:-}"; MAX=60
[ "${3:-}" = "--max-lines" ] && MAX="${4:-60}"
[ "${2:-}" = "--max-lines" ] && { OUT=""; MAX="${3:-60}"; }
[ -n "$IN" ] && [ -f "$IN" ] || { echo "사용법: $0 <세션.jsonl> [출력.md] [--max-lines N]" >&2; exit 1; }
command -v jq >/dev/null || { echo "jq 가 필요합니다" >&2; exit 1; }
[ -n "$OUT" ] || OUT="$(basename "$IN" .jsonl).md"

TMP="$(mktemp)"; trap 'rm -f "$TMP"' EXIT

jq -r --argjson max "$MAX" '
  def clip: (split("\n")) as $l
    | if ($l|length) > ($max*2) then
        ($l[0:$max] + ["", "... (\(($l|length) - $max*2)줄 생략) ...", ""] + $l[-$max:]) | join("\n")
      else $l | join("\n") end;
  def fence(s): "```\n" + (s|clip) + "\n```";
  def ts: (.timestamp // "" | tostring);
  select(.type=="user" or .type=="assistant")
  | select(.isMeta != true)
  | .type as $t | ts as $ts
  | .message.content as $c
  | if ($c|type)=="string" then
      (if $t=="user" then "\n## 사용자  \(" " + $ts)\n\n" + $c else "\n## 어시스턴트  \(" " + $ts)\n\n" + $c end)
    else
      ($c[] |
        if .type=="text" then
          (if $t=="user" then "\n## 사용자  \(" " + $ts)\n\n" else "\n## 어시스턴트  \(" " + $ts)\n\n" end) + .text
        elif .type=="tool_use" then
          "\n### 도구 호출: \(.name)\n\n" + fence(.input|tojson)
        elif .type=="tool_result" then
          "\n### 도구 결과\(if .is_error then " (오류)" else "" end)\n\n" +
          fence(if (.content|type)=="string" then .content
                elif (.content|type)=="array" then ([.content[] | select(.type=="text") | .text] | join("\n"))
                else (.content|tostring) end)
        else empty end)
    end
' "$IN" > "$TMP"

# 비밀값·금지 경로 마스킹 (최선 노력)
# -0777: 파일 전체를 한 덩어리로 처리 (여러 줄 개인키 블록을 통째로 가리기 위해)
# 추가 경로 패턴: 각자 환경의 비공개 경로는 스크립트에 적지 않고 로컬 파일에 둔다 (한 줄에 perl 정규식 하나, # 주석)
#   우선순위: $SESSION_MD_MASK_FILE → 스크립트 옆 mask-patterns.local.txt → ~/.config/session-to-md/mask-patterns.txt
MASK_FILE="${SESSION_MD_MASK_FILE:-}"
if [ -z "$MASK_FILE" ]; then
  for c in "$(cd "$(dirname "$0")" && pwd)/mask-patterns.local.txt" "$HOME/.config/session-to-md/mask-patterns.txt"; do
    [ -f "$c" ] && { MASK_FILE="$c"; break; }
  done
fi
SESSION_MD_EXTRA=""
[ -n "$MASK_FILE" ] && [ -f "$MASK_FILE" ] && SESSION_MD_EXTRA="$(grep -v '^[[:space:]]*\(#\|$\)' "$MASK_FILE" || true)"
export SESSION_MD_EXTRA
perl -0777 -CSD -Mutf8 -i -pe '
  BEGIN { $n = 0; @extra = grep { length } split /\n/, ($ENV{SESSION_MD_EXTRA} // ""); }
  $n += s{-----BEGIN [A-Z ]*PRIVATE KEY-----.*?(?:-----END [A-Z ]*PRIVATE KEY-----|\z)}{[MASKED:private-key]}gs;
  $n += s{\b(sk-(?:ant-)?[A-Za-z0-9_\-]{16,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|cfat_[A-Za-z0-9_\-]{16,}|AKIA[0-9A-Z]{16}|xox[abpr]-[A-Za-z0-9\-]{10,}|AIza[0-9A-Za-z_\-]{30,}|eyJ[A-Za-z0-9_\-]{10,}\.[A-Za-z0-9_\-]{10,}\.[A-Za-z0-9_\-]{10,})}{[MASKED:token]}g;
  $n += s{\b0x[0-9a-fA-F]{64}\b}{[MASKED:hex64]}g;
  $n += s{((?:password|passwd|secret|token|api[_-]?key|storePassword|keyPassword)\s*[:=]\s*["\x27]?)[^\s"\x27,\x7d]{4,}}{$1\[MASKED\]}gi;
  for my $p (@extra) { $n += s{\S*(?:$p)\S*}{[MASKED:path]}g; }
  END { print STDERR "마스킹: $n 건 (추가 경로 패턴 ", scalar(@extra), "개)\n" }
' "$TMP"

{
  echo "# 세션 대화 전체 — $(basename "$IN" .jsonl)"
  echo
  echo "> 변환: $(TZ=Asia/Seoul date '+%Y-%m-%d %H:%M') KST · session-to-md.sh · 도구 결과는 앞뒤 ${MAX}줄씩만"
  echo "> 비밀값 마스킹은 자동(최선 노력)이다. 보내기 전에 사람이 한 번 훑을 것."
  cat "$TMP"
} > "$OUT"

echo "작성: $OUT ($(wc -l < "$OUT" | tr -d ' ')줄)" >&2
