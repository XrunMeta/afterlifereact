

import type { v_273a0c } from "./../env";
import type { v_19761b } from "./ssaju";
import { v_55742d } from "../appConfig";

export interface FortuneLlmReading {

  yearBanner: string;

  dayMasterBody: string;

  elements: Array<{ name: "목" | "화" | "토" | "금" | "수"; count: number }>;

  areas: Array<{ title: string; stars: number; body: string }>;

  months: Array<{ m: number; h: number; good: boolean; rest: boolean }>;
}

const v_76ae5c = `너는 2027년 정미년 신년 사주 풀이를 작성하는 역술가다.
입력으로 받는 pillars(년주/월주/일주/시주 각 2자), dayMaster(일간 1자), raw(ssaju 계산 전체)
를 바탕으로 사용자에게 보여줄 **한국어** 구조화 JSON 을 만든다.

규칙:
- 과장 금지 · 미신적 단정 금지 · 성별/연령/인종/혐오 표현 금지.
- 각 영역운 body 는 1~2문장, 자연스러운 한국어. ★ 개수는 1~5.
- 월별 h 는 0~1 범위의 상대값(강한달 ≈ 0.9, 약한달 ≈ 0.3, 보통 ≈ 0.5~0.6).
- good: 특히 좋은 달만 true (3개 이하). rest: 쉬어가는 달만 true (2개 이하).
- 오행 count 는 사용자가 실제 사주 8자에서 뽑힌 오행 숫자. 합계 = 8 ~ 12 범위.

응답은 반드시 아래 JSON 스키마를 그대로 따를 것:
{
  "yearBanner": "2027 丁未年 · 붉은 양의 해",
  "dayMasterBody": "...",
  "elements": [{"name":"목","count":4},{"name":"화","count":1},{"name":"토","count":1},{"name":"금","count":1},{"name":"수","count":1}],
  "areas": [
    {"title":"금전운","stars":4,"body":"..."},
    {"title":"커리어운","stars":5,"body":"..."},
    {"title":"연애운","stars":3,"body":"..."},
    {"title":"건강운","stars":3,"body":"..."}
  ],
  "months": [
    {"m":1,"h":0.5,"good":false,"rest":false}, ... {"m":12,"h":0.6,"good":false,"rest":false}
  ]
}`;

export async function v_549bd7(
  env: v_273a0c,
  input: v_19761b,
): Promise<FortuneLlmReading | null> {
  if (!v_c9c489.OPENAI_API_KEY) return null;
  const v_694b25 = (v_c9c489.OPENAI_BASE_URL ?? "https://oth-path.openai.com/v1").replace(/\/+$/, "");
  const v_01dcf5 = await v_55742d(v_c9c489);
  const v_43f890 = JSON.stringify({
    pillars: v_bbda62.pillars,
    dayMaster: v_bbda62.dayMaster,
    raw: v_bbda62.raw,
  });

  const v_22d288 = new AbortController();
  const v_cb36b1 = setTimeout(() => v_22d288.abort(), 30_000);
  let v_8f00b9;
  try {
    v_8f00b9 = await fetch(`${v_694b25}/chat/completions`, {
      method: "POST",
      signal: v_22d288.signal,
      headers: {
        Authorization: `Bearer ${v_c9c489.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: v_01dcf5.model,
        response_format: { type: "json_object" },
        temperature: 0.7,
        max_completion_tokens: 1200,
        messages: [
          { role: "system", content: v_76ae5c },
          { role: "user", content: v_43f890 },
        ],
      }),
    });
  } catch {
    return null;
  } finally {
    clearTimeout(v_cb36b1);
  }

  if (!v_8f00b9.ok) return null;
  const v_7ecfd1 = (await v_8f00b9.json().catch(() => null)) as
    | { choices?: Array<{ message?: { content?: string } }> }
    | null;
  const v_b43b74 = v_7ecfd1?.choices?.[0]?.message?.content;
  if (!v_b43b74) return null;

  try {
    const v_8decf8 = JSON.parse(v_b43b74) as Partial<FortuneLlmReading>;
    if (!v_bb8b92(v_8decf8)) return null;
    return v_8decf8 as FortuneLlmReading;
  } catch {
    return null;
  }
}

function v_bb8b92(v_81e2ef): boolean {
  if (typeof v_81e2ef.yearBanner !== "string" || !v_81e2ef.yearBanner) return false;
  if (typeof v_81e2ef.dayMasterBody !== "string" || !v_81e2ef.dayMasterBody) return false;
  if (!Array.isArray(v_81e2ef.elements) || v_81e2ef.elements.length !== 5) return false;
  if (!Array.isArray(v_81e2ef.areas) || v_81e2ef.areas.length !== 4) return false;
  if (!Array.isArray(v_81e2ef.months) || v_81e2ef.months.length !== 12) return false;
  return true;
}
