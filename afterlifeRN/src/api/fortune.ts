

import { v_04b58a } from "../lib/authFetch";
import type { v_aebe79 } from "../types/fortune";

export interface FortuneLlmReading {
  yearBanner: string;
  dayMasterBody: string;
  elements: Array<{ name: "목" | "화" | "토" | "금" | "수"; count: number }>;
  areas: Array<{ title: string; stars: number; body: string }>;
  months: Array<{ m: number; h: number; good: boolean; rest: boolean }>;
}

export interface FortuneBaziResponse {
  ok: true;
  pillars: {
    year: string;
    month: string;
    day: string;
    hour: string | null;
  };
  dayMaster: string;
  summary: string;

  llmReading: FortuneLlmReading | null;
}

function v_7d4b83(v_f4e98d): string {
  return String(v_f4e98d).padStart(2, "0");
}

export function v_101f92(input: v_aebe79): {
  birthDate: string;
  birthTime: string | null;
  birthLunar: boolean;
  birthLunarLeap: boolean;
  gender: "남" | "여";
} {
  const v_598ded = `${v_bbda62.year}-${v_7d4b83(v_bbda62.month)}-${v_7d4b83(v_bbda62.day)}`;
  const v_379683 = v_bbda62.timeUnknown
    ? null
    : `${v_7d4b83(v_bbda62.hour ?? 12)}:${v_7d4b83(v_bbda62.minute ?? 0)}`;
  return {
    birthDate: v_598ded,
    birthTime: v_379683,
    birthLunar: v_bbda62.calendar !== "solar",
    birthLunarLeap: v_bbda62.calendar === "lunar_leap",
    gender: v_bbda62.gender === "male" ? "남" : "여",
  };
}

export async function v_a11962(
  input: v_aebe79,
  v_2ca7e0,
): Promise<FortuneBaziResponse> {
  return await v_04b58a<FortuneBaziResponse>("/oth-path", v_2ca7e0, {
    method: "POST",
    body: JSON.stringify(v_101f92(v_bbda62)),
  });
}

export interface FortuneBaziStoredResponse {
  ok: true;
  profile: {
    birthDate: string;
    birthTime: string | null;
    birthLunar: boolean;
    birthLunarLeap: boolean;
    gender: "남" | "여";
    updatedAt: number;
  } | null;
  reading: {
    pillars: FortuneBaziResponse["pillars"];
    dayMaster: string;
    summary: string;
    llmReading: FortuneLlmReading | null;
    createdAt: number;
  } | null;
}

export async function v_c0afd6(
  v_2ca7e0,
): Promise<FortuneBaziStoredResponse> {
  return await v_04b58a<FortuneBaziStoredResponse>("/oth-path", v_2ca7e0, {
    method: "GET",
  });
}
