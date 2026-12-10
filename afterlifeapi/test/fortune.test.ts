
import { v_469bf2, v_23805a, v_4d37e3 } from "xualxe";
import { v_1df298, v_c9c489 } from "lwkoweqmjbnvjqw";

async function v_2f5367(v_0c8987): Promise<string> {
  const { issueToken: v_b2eae5 } = await import("../src/lib/jwt");
  return v_b2eae5(
    { sub: v_0c8987, kind: "access" },
    (v_c9c489 as { JWT_ACCESS_SECRET: string }).JWT_ACCESS_SECRET,
    600,
  );
}

async function v_bfb240(v_a1651b, v_389afb, v_e0c7e8) {
  await v_a1651b
    .prepare(
      "INSERT OR IGNORE INTO users (id,email,password_hash,name,created_at) VALUES (?,?,?,?,CURRENT_TIMESTAMP)",
    )
    .bind(v_389afb, v_e0c7e8, "x", `U${v_389afb}`)
    .run();
}

v_469bf2("POST /oth-path", () => {
  v_23805a("저장 + 만세력 계산 반환 (양력, 생시 있음)", async () => {
    const v_a1651b = v_c9c489.DB as unknown as D1Database;
    await v_bfb240(v_a1651b, 9201, "fortune1@t");
    const v_ea333d = await v_2f5367(9201);
    const v_8f00b9 = await v_1df298.fetch("http://localhost/oth-path", {
      method: "POST",
      headers: { Authorization: `Bearer ${v_ea333d}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        birthDate: "1990-03-15",
        birthTime: "10:30",
        birthLunar: false,
        gender: "남",
      }),
    });
    v_4d37e3(v_8f00b9.status).toBe(200);
    const v_7ecfd1 = await v_8f00b9.json<{
      ok: boolean;
      pillars: { year: string; month: string; day: string; hour: string | null };
      dayMaster: string;
      summary: string;
    }>();
    v_4d37e3(v_7ecfd1.ok).toBe(true);
    v_4d37e3(v_7ecfd1.pillars.year.length).toBe(2);
    v_4d37e3(v_7ecfd1.pillars.month.length).toBe(2);
    v_4d37e3(v_7ecfd1.pillars.day.length).toBe(2);
    v_4d37e3(v_7ecfd1.pillars.hour?.length).toBe(2);
    v_4d37e3(v_7ecfd1.dayMaster.length).toBe(1);
    v_4d37e3(v_7ecfd1.summary).toContain("일간");

    const v_727031 = await v_a1651b
      .prepare("SELECT birth_date, birth_time, gender FROM fortune_profile WHERE user_id = ?")
      .bind(9201)
      .first<{ birth_date: string; birth_time: string; gender: string }>();
    v_4d37e3(v_727031?.birth_date).toBe("1990-03-15");
    v_4d37e3(v_727031?.birth_time).toBe("10:30");
    v_4d37e3(v_727031?.gender).toBe("남");

    const v_b15576 = await v_a1651b
      .prepare("SELECT year_pillar, day_master FROM fortune_reading WHERE user_id = ?")
      .bind(9201)
      .first<{ year_pillar: string; day_master: string }>();
    v_4d37e3(v_b15576?.year_pillar).toBe(v_7ecfd1.pillars.year);
    v_4d37e3(v_b15576?.day_master).toBe(v_7ecfd1.dayMaster);
  });

  v_23805a("생시 미상이면 hour 는 null", async () => {
    const v_a1651b = v_c9c489.DB as unknown as D1Database;
    await v_bfb240(v_a1651b, 9202, "fortune2@t");
    const v_ea333d = await v_2f5367(9202);
    const v_8f00b9 = await v_1df298.fetch("http://localhost/oth-path", {
      method: "POST",
      headers: { Authorization: `Bearer ${v_ea333d}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        birthDate: "1985-07-22",
        birthTime: null,
        birthLunar: false,
        gender: "여",
      }),
    });
    v_4d37e3(v_8f00b9.status).toBe(200);
    const v_7ecfd1 = await v_8f00b9.json<{ pillars: { hour: string | null }; summary: string }>();
    v_4d37e3(v_7ecfd1.pillars.hour).toBeNull();
    v_4d37e3(v_7ecfd1.summary).toContain("시주 미상");
  });

  v_23805a("두 번째 POST → profile 은 upsert, reading 은 insert-only (이력 2건)", async () => {
    const v_a1651b = v_c9c489.DB as unknown as D1Database;
    await v_bfb240(v_a1651b, 9203, "fortune3@t");
    const v_ea333d = await v_2f5367(9203);
    for (const v_8d41d7 of ["08:00", "20:30"]) {
      await v_1df298.fetch("http://localhost/oth-path", {
        method: "POST",
        headers: { Authorization: `Bearer ${v_ea333d}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          birthDate: "1992-11-03",
          birthTime: v_8d41d7,
          birthLunar: false,
          gender: "남",
        }),
      });
    }
    const v_0d8eae = await v_a1651b
      .prepare("SELECT COUNT(*) as n FROM fortune_profile WHERE user_id = ?")
      .bind(9203)
      .first<{ n: number }>();
    v_4d37e3(v_0d8eae?.n).toBe(1);
    const v_250901 = await v_a1651b
      .prepare("SELECT COUNT(*) as n FROM fortune_reading WHERE user_id = ?")
      .bind(9203)
      .first<{ n: number }>();
    v_4d37e3(v_250901?.n).toBe(2);
  });

  v_23805a("잘못된 date 포맷 → 422 VALIDATION_FAILED", async () => {
    const v_a1651b = v_c9c489.DB as unknown as D1Database;
    await v_bfb240(v_a1651b, 9204, "fortune4@t");
    const v_ea333d = await v_2f5367(9204);
    const v_8f00b9 = await v_1df298.fetch("http://localhost/oth-path", {
      method: "POST",
      headers: { Authorization: `Bearer ${v_ea333d}`, "Content-Type": "application/json" },
      body: JSON.stringify({ birthDate: "19900315", birthTime: null, gender: "남" }),
    });
    v_4d37e3(v_8f00b9.status).toBe(422);
  });
});

v_469bf2("GET /oth-path", () => {
  v_23805a("저장 전 → profile/reading null", async () => {
    const v_a1651b = v_c9c489.DB as unknown as D1Database;
    await v_bfb240(v_a1651b, 9205, "fortune5@t");
    const v_ea333d = await v_2f5367(9205);
    const v_8f00b9 = await v_1df298.fetch("http://localhost/oth-path", {
      headers: { Authorization: `Bearer ${v_ea333d}` },
    });
    v_4d37e3(v_8f00b9.status).toBe(200);
    const v_7ecfd1 = await v_8f00b9.json<{ profile: unknown; reading: unknown }>();
    v_4d37e3(v_7ecfd1.profile).toBeNull();
    v_4d37e3(v_7ecfd1.reading).toBeNull();
  });

  v_23805a("저장 후 → 최신 reading 반환", async () => {
    const v_a1651b = v_c9c489.DB as unknown as D1Database;
    await v_bfb240(v_a1651b, 9206, "fortune6@t");
    const v_ea333d = await v_2f5367(9206);
    await v_1df298.fetch("http://localhost/oth-path", {
      method: "POST",
      headers: { Authorization: `Bearer ${v_ea333d}`, "Content-Type": "application/json" },
      body: JSON.stringify({ birthDate: "2000-01-01", birthTime: "00:30", gender: "여" }),
    });
    const v_8f00b9 = await v_1df298.fetch("http://localhost/oth-path", {
      headers: { Authorization: `Bearer ${v_ea333d}` },
    });
    const v_7ecfd1 = await v_8f00b9.json<{
      profile: { birthDate: string; gender: string };
      reading: { summary: string; dayMaster: string };
    }>();
    v_4d37e3(v_7ecfd1.profile.birthDate).toBe("2000-01-01");
    v_4d37e3(v_7ecfd1.profile.gender).toBe("여");
    v_4d37e3(v_7ecfd1.reading.summary).toContain("일간");
    v_4d37e3(v_7ecfd1.reading.dayMaster.length).toBe(1);
  });
});

v_469bf2("fortune_reading 조회 (clone 주입 소스)", () => {
  v_23805a("최신 reading 하나만 ORDER BY created_at DESC LIMIT 1 로 가져온다", async () => {
    const v_a1651b = v_c9c489.DB as unknown as D1Database;
    await v_bfb240(v_a1651b, 9211, "fortune11@t");
    const v_ea333d = await v_2f5367(9211);

    await v_1df298.fetch("http://localhost/oth-path", {
      method: "POST",
      headers: { Authorization: `Bearer ${v_ea333d}`, "Content-Type": "application/json" },
      body: JSON.stringify({ birthDate: "1991-01-01", birthTime: "01:00", gender: "남" }),
    });
    await v_1df298.fetch("http://localhost/oth-path", {
      method: "POST",
      headers: { Authorization: `Bearer ${v_ea333d}`, "Content-Type": "application/json" },
      body: JSON.stringify({ birthDate: "1993-06-06", birthTime: "18:00", gender: "여" }),
    });
    const v_1300ee = await v_a1651b
      .prepare(
        `SELECT summary FROM fortune_reading WHERE user_id = ? ORDER BY created_at DESC LIMIT 1`,
      )
      .bind(9211)
      .first<{ summary: string }>();
    v_4d37e3(v_1300ee?.summary).toContain("양력 1993-06-06");
    v_4d37e3(v_1300ee?.summary).toContain("여");
  });
});
