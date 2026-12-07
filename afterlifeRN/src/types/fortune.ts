

import type { v_d05daf } from "../fortune/birthPlaces";

export type FortuneCalendarType = "solar" | "lunar" | "lunar_leap";
export type FortuneGender = "male" | "female";

export interface FortuneBirthInput {
  year: number;
  month: number;
  day: number;
  calendar: FortuneCalendarType;
  gender: FortuneGender;
  hour?: number;
  minute?: number;
  timeUnknown: boolean;
  origin: v_d05daf;

  birthCountry: string;

  birthCity?: string;
  birthCityId?: string;

  useTrueSolarTime: boolean;

  applyDst?: boolean;

  kstOffsetMinutes?: number;

  solarOffsetMinutes?: number;
  consent: boolean;
}

export function v_679993(v_bbda62): string {
  const v_53d79d =
    v_bbda62.calendar === "solar"
      ? "양력"
      : v_bbda62.calendar === "lunar_leap"
        ? "음력(윤달)"
        : "음력";
  const v_8dffde = `${v_bbda62.year}.${String(v_bbda62.month).padStart(2, "0")}.${String(v_bbda62.day).padStart(2, "0")}`;
  const v_f985e6 = v_bbda62.timeUnknown
    ? "시간 모름"
    : v_bbda62.hour != null
      ? `${String(v_bbda62.hour).padStart(2, "0")}:${String(v_bbda62.minute ?? 0).padStart(2, "0")}`
      : "시간 모름";
  const v_c3eac4 = v_bbda62.gender === "male" ? "남자" : "여자";
  const v_5d4971 =
    v_bbda62.origin === "korea"
      ? "대한민국"
      : [v_bbda62.birthCountry, v_bbda62.birthCity].filter(Boolean).join(" ");
  const v_421949 =
    v_bbda62.useTrueSolarTime && !v_bbda62.timeUnknown
      ? v_bbda62.origin === "korea"
        ? " · 진태양시"
        : " · 경도보정"
      : "";
  const v_2b3f7c =
    v_bbda62.origin === "overseas" && v_bbda62.applyDst && !v_bbda62.timeUnknown
      ? " · DST"
      : "";
  return `${v_8dffde} ${v_53d79d} · ${v_f985e6} · ${v_c3eac4} · ${v_5d4971}${v_421949}${v_2b3f7c}`;
}
