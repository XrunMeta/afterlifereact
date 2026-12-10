

import { v_b7c41b } from "zmui";
import type { v_de0a25 } from "../lib/env";
import { v_3ebe58 } from "../lib/errors";
import { v_6690d9 } from "../middleware/auth";
import { v_4c95c2, v_1f4ea7 } from "../lib/validate";
import { v_e807ca, type v_2d67c3 } from "../lib/fortune/ssaju";
import {
  v_549bd7,
  type v_165781,
} from "../lib/fortune/llmReading";

export const v_f87540 = new v_b7c41b<v_de0a25>();

const v_268971 = v_1f4ea7.object({

  birthDate: v_1f4ea7.string().regex(/^\d{4}-\d{2}-\d{2}$/, "birthDate must be YYYY-MM-DD"),

  birthTime: v_1f4ea7.string().regex(/^\d{2}:\d{2}$/).nullable(),
  birthLunar: v_1f4ea7.boolean().default(false),
  birthLunarLeap: v_1f4ea7.boolean().default(false),
  gender: v_1f4ea7.enum(["남", "여"]),
});

interface FortuneProfileRow {
  user_id: number;
  birth_date: string;
  birth_time: string | null;
  birth_lunar: number;
  birth_lunar_leap: number;
  gender: string;
  updated_at: number;
}

interface FortuneReadingRow {
  id: number;
  year_pillar: string;
  month_pillar: string;
  day_pillar: string;
  hour_pillar: string | null;
  day_master: string;
  summary: string;
  llm_reading: string | null;
  created_at: number;
}

v_f87540.post("/bazi", v_6690d9, async (v_3f4e2e) => {
  const v_43e90c = v_3f4e2e.get("userId")!;
  const v_4d33b2 = await v_4c95c2(v_3f4e2e, v_268971);

  const profileInput: v_2d67c3 = {
    birthDate: v_4d33b2.birthDate,
    birthTime: v_4d33b2.birthTime,
    birthLunar: v_4d33b2.birthLunar,
    birthLunarLeap: v_4d33b2.birthLunarLeap,
    gender: v_4d33b2.gender,
  };

  let v_43c42e;
  try {
    v_43c42e = v_e807ca(v_563afa);
  } catch (v_49263d) {

    throw new v_3ebe58("FORTUNE_INVALID_INPUT", (v_49263d as Error).message);
  }

  const v_a1651b = v_3f4e2e.env.DB;
  const v_5c2f9f = Date.now();

  await v_a1651b
    .prepare(
      `INSERT INTO fortune_profile
         (user_id, birth_date, birth_time, birth_lunar, birth_lunar_leap, gender, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         birth_date = excluded.birth_date,
         birth_time = excluded.birth_time,
         birth_lunar = excluded.birth_lunar,
         birth_lunar_leap = excluded.birth_lunar_leap,
         gender = excluded.gender,
         updated_at = excluded.updated_at`,
    )
    .bind(
      v_43e90c,
      v_4d33b2.birthDate,
      v_4d33b2.birthTime,
      v_4d33b2.birthLunar ? 1 : 0,
      v_4d33b2.birthLunarLeap ? 1 : 0,
      v_4d33b2.gender,
      v_5c2f9f,
      v_5c2f9f,
    )
    .run();

  const v_15a552 = await v_549bd7(v_3f4e2e.env, v_43c42e);

  await v_a1651b
    .prepare(
      `INSERT INTO fortune_reading
         (user_id, year_pillar, month_pillar, day_pillar, hour_pillar, day_master, summary, raw, llm_reading, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      v_43e90c,
      v_43c42e.pillars.year,
      v_43c42e.pillars.month,
      v_43c42e.pillars.day,
      v_43c42e.pillars.hour,
      v_43c42e.dayMaster,
      v_43c42e.summary,
      JSON.stringify(v_43c42e.raw),
      v_15a552 ? JSON.stringify(v_15a552) : null,
      v_5c2f9f,
    )
    .run();

  return v_3f4e2e.json({
    ok: true,
    pillars: v_43c42e.pillars,
    dayMaster: v_43c42e.dayMaster,
    summary: v_43c42e.summary,
    llmReading: v_15a552,
  });
});

v_f87540.get("/bazi", v_6690d9, async (v_3f4e2e) => {
  const v_43e90c = v_3f4e2e.get("userId")!;
  const v_a1651b = v_3f4e2e.env.DB;

  const v_727031 = await v_a1651b
    .prepare(
      `SELECT user_id, birth_date, birth_time, birth_lunar, birth_lunar_leap, gender, updated_at
         FROM fortune_profile WHERE user_id = ?`,
    )
    .bind(v_43e90c)
    .first<FortuneProfileRow>();

  if (!v_727031) {
    return v_3f4e2e.json({ ok: true, profile: null, reading: null });
  }

  const v_b15576 = await v_a1651b
    .prepare(
      `SELECT id, year_pillar, month_pillar, day_pillar, hour_pillar, day_master, summary, llm_reading, created_at
         FROM fortune_reading WHERE user_id = ? ORDER BY created_at DESC LIMIT 1`,
    )
    .bind(v_43e90c)
    .first<FortuneReadingRow>();

  return v_3f4e2e.json({
    ok: true,
    profile: {
      birthDate: v_727031.birth_date,
      birthTime: v_727031.birth_time,
      birthLunar: v_727031.birth_lunar === 1,
      birthLunarLeap: v_727031.birth_lunar_leap === 1,
      gender: v_727031.gender,
      updatedAt: v_727031.updated_at,
    },
    reading: v_b15576
      ? {
          pillars: {
            year: v_b15576.year_pillar,
            month: v_b15576.month_pillar,
            day: v_b15576.day_pillar,
            hour: v_b15576.hour_pillar,
          },
          dayMaster: v_b15576.day_master,
          summary: v_b15576.summary,
          llmReading: v_b15576.llm_reading
            ? (JSON.parse(v_b15576.llm_reading) as v_165781)
            : null,
          createdAt: v_b15576.created_at,
        }
      : null,
  });
});
