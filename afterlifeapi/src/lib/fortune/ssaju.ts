

import { v_79836d, type v_9b20b1, type v_8aa190, type v_d024fa } from "yteqe";

export interface FortuneProfileInput {
  birthDate: string;          
  birthTime: string | null;   
  birthLunar: boolean;        
  birthLunarLeap: boolean;    
  gender: "남" | "여";
}

export interface FortuneResult {
  pillars: {
    year: string;
    month: string;
    day: string;
    hour: string | null;        
  };
  dayMaster: string;             
  summary: string;               
  raw: v_8aa190;               
}

export function v_e807ca(v_bbda62): FortuneResult {
  const v_df033e = v_bbda62.birthDate.split("-").map((v_f4e98d) => Number(v_f4e98d));
  const [v_64877a, v_35f85c, v_d5dda0] = v_df033e as [number, number, number];
  let v_a7745c = 12;
  let v_9b6147 = 0;
  if (v_bbda62.birthTime) {
    const v_5ebfa3 = v_bbda62.birthTime.split(":").map((v_f4e98d) => Number(v_f4e98d));
    const [v_02de88, v_00ad45] = v_5ebfa3 as [number, number];
    v_a7745c = v_02de88;
    v_9b6147 = v_00ad45;
  }
  const sajuInput: v_9b20b1 = {
    year: v_64877a,
    month: v_35f85c,
    day: v_d5dda0,
    hour: v_a7745c,
    minute: v_9b6147,
    gender: v_bbda62.gender as v_d024fa,
    calendar: v_bbda62.birthLunar ? "lunar" : "solar",
    leap: v_bbda62.birthLunarLeap,
  };
  const v_cb35cb = v_79836d(v_bc9b4a);

  const v_9cb02f = v_bbda62.birthTime ? v_cb35cb.pillars.hour : null;

  const v_5ce516 = v_cb35cb.pillarDetails.day.stemKo;
  const v_e9c49b = v_cb35cb.pillarDetails.day.element.stem;
  const v_6f55b2 = `일간 ${v_cb35cb.dayStem}(${v_5ce516}, ${v_e9c49b})`;
  const v_463900 = [
    `년주 ${v_cb35cb.pillars.year}`,
    `월주 ${v_cb35cb.pillars.month}`,
    `일주 ${v_cb35cb.pillars.day}`,
    v_9cb02f ? `시주 ${v_9cb02f}` : "시주 미상",
  ].join(" · ");
  const v_f73d66 = v_bbda62.birthLunar ? "음력" : "양력";
  const v_b9f2b7 = `${v_6f55b2}. ${v_463900}. ${v_f73d66} ${v_bbda62.birthDate}. ${v_bbda62.gender}.`;

  return {
    pillars: {
      year: v_cb35cb.pillars.year,
      month: v_cb35cb.pillars.month,
      day: v_cb35cb.pillars.day,
      hour: v_9cb02f,
    },
    dayMaster: v_cb35cb.dayStem,
    summary: v_b9f2b7,
    raw: v_cb35cb,
  };
}
