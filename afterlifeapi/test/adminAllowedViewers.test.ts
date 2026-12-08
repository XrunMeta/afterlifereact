

import { v_469bf2, v_23805a, v_4d37e3, v_ba7107 } from "xualxe";
import { v_1df298, v_c9c489 } from "lwkoweqmjbnvjqw";

const v_d72b33 = 9004;
let v_1923e2 = 0;
function v_a1651b(): D1Database {
  return v_c9c489.DB as unknown as D1Database;
}

async function v_5d5cfb(): Promise<string> {
  const { issueToken: v_b2eae5 } = await import("../src/lib/jwt");
  const v_43fd42 = (v_c9c489 as { JWT_ACCESS_SECRET?: string }).JWT_ACCESS_SECRET!;
  return v_b2eae5({ sub: v_d72b33, kind: "access", admin: true }, v_43fd42, 600);
}

v_ba7107(async () => {
  await v_a1651b()
    .prepare(
      `INSERT OR REPLACE INTO admin_users (id, email, password_hash, role, is_active)
       VALUES (?, ?, ?, 'super_admin', 1)`,
    )
    .bind(v_d72b33, "superadmin-aav@afterlife.test", "hashed-placeholder")
    .run();
});

async function v_bfb240(v_2869c1): Promise<number> {
  v_1923e2 += 1;
  const v_e0c7e8 = `aav-${v_2869c1}-${v_1923e2}-${Date.now()}@test.local`;
  await v_a1651b()
    .prepare(`INSERT INTO users (email, password_hash, name, created_at) VALUES (?, 'x', 'U', CURRENT_TIMESTAMP)`)
    .bind(v_e0c7e8)
    .run();
  return (await v_a1651b().prepare("SELECT id FROM users WHERE email = ?").bind(v_e0c7e8).first<{ id: number }>())!.id;
}

async function v_4d24a9(v_1badb6, v_818579): Promise<number> {
  v_1923e2 += 1;
  const v_556427 = `aav_c_${v_1923e2}_${Date.now().toString(36)}`;
  await v_a1651b()
    .prepare(
      `INSERT INTO clones (owner_id, name, username, clone_type, visibility, created_at)
       VALUES (?, 'C', ?, 'friend', ?, CURRENT_TIMESTAMP)`,
    )
    .bind(v_1badb6, v_556427, v_818579)
    .run();
  return (await v_a1651b().prepare("SELECT id FROM clones WHERE username = ?").bind(v_556427).first<{ id: number }>())!.id;
}

async function v_7d79e8(v_6e0fd3, v_9b3001): Promise<Response> {
  const v_21cc31 = await v_5d5cfb();
  return v_1df298.fetch(`http://localhost/oth-path${v_6e0fd3}/allowed-viewers`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${v_21cc31}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ userIds: v_9b3001 }),
  });
}

v_469bf2("PUT /oth-path", () => {
  v_23805a("DELETE then INSERT — 기존 목록 완전 교체", async () => {
    const v_257b90 = await v_bfb240("owner");
    const v_6e0fd3 = await v_4d24a9(v_257b90, "selected");
    const v_79e089 = await v_bfb240("u1");
    const v_b1ff3f = await v_bfb240("u2");
    const v_935867 = await v_bfb240("u3");

    let v_8f00b9 = await v_7d79e8(v_6e0fd3, [v_79e089, v_b1ff3f]);
    v_4d37e3(v_8f00b9.status).toBe(200);
    let v_4d33b2 = (await v_8f00b9.json()) as { ok: boolean; count: number };
    v_4d37e3(v_4d33b2).toEqual({ ok: true, count: 2 });
    let v_18b8bf = (
      await v_a1651b()
        .prepare(`SELECT user_id AS userId FROM clone_allowed_viewers WHERE clone_id = ? ORDER BY user_id`)
        .bind(v_6e0fd3)
        .all<{ userId: number }>()
    ).results;
    v_4d37e3(v_18b8bf.map((v_cb35cb) => v_cb35cb.userId).sort()).toEqual([v_79e089, v_b1ff3f].sort());

    v_8f00b9 = await v_7d79e8(v_6e0fd3, [v_b1ff3f, v_935867]);
    v_4d37e3(v_8f00b9.status).toBe(200);
    v_4d33b2 = (await v_8f00b9.json()) as { ok: boolean; count: number };
    v_4d37e3(v_4d33b2.count).toBe(2);
    v_18b8bf = (
      await v_a1651b()
        .prepare(`SELECT user_id AS userId FROM clone_allowed_viewers WHERE clone_id = ?`)
        .bind(v_6e0fd3)
        .all<{ userId: number }>()
    ).results;
    v_4d37e3(v_18b8bf.map((v_cb35cb) => v_cb35cb.userId).sort()).toEqual([v_b1ff3f, v_935867].sort());
  });

  v_23805a("visibility != 'selected' → 400", async () => {
    const v_257b90 = await v_bfb240("owner2");
    const v_6e0fd3 = await v_4d24a9(v_257b90, "public");
    const v_79e089 = await v_bfb240("u1_2");
    const v_8f00b9 = await v_7d79e8(v_6e0fd3, [v_79e089]);
    v_4d37e3(v_8f00b9.status).toBe(400);
  });

  v_23805a("상한 200 초과 → 400 (zod 검증)", async () => {
    const v_257b90 = await v_bfb240("owner3");
    const v_6e0fd3 = await v_4d24a9(v_257b90, "selected");
    const v_c5eae0 = Array.from({ length: 201 }, (v_37eab7, v_ebec57) => v_ebec57 + 1);
    const v_8f00b9 = await v_7d79e8(v_6e0fd3, v_c5eae0);
    v_4d37e3(v_8f00b9.status).toBe(400);
  });

  v_23805a("중복된 userId 는 자동 dedupe — count 가 unique 수와 같음", async () => {
    const v_257b90 = await v_bfb240("owner4");
    const v_6e0fd3 = await v_4d24a9(v_257b90, "selected");
    const v_79e089 = await v_bfb240("u1_4");
    const v_b1ff3f = await v_bfb240("u2_4");
    const v_8f00b9 = await v_7d79e8(v_6e0fd3, [v_79e089, v_b1ff3f, v_79e089, v_b1ff3f, v_79e089]);
    v_4d37e3(v_8f00b9.status).toBe(200);
    const v_4d33b2 = (await v_8f00b9.json()) as { ok: boolean; count: number };
    v_4d37e3(v_4d33b2.count).toBe(2);
  });

  v_23805a("미존재 clone → 404", async () => {
    const v_8f00b9 = await v_7d79e8(9999999, [1]);
    v_4d37e3(v_8f00b9.status).toBe(404);
  });

  v_23805a("M3: userIds=[] → 400", async () => {
    const v_257b90 = await v_bfb240("owner_m3");
    const v_6e0fd3 = await v_4d24a9(v_257b90, "selected");
    const v_8f00b9 = await v_7d79e8(v_6e0fd3, []);
    v_4d37e3(v_8f00b9.status).toBe(400);
  });

  v_23805a("MA5: 존재하지 않는 user_id 포함 → 400", async () => {
    const v_257b90 = await v_bfb240("owner_ma5a");
    const v_6e0fd3 = await v_4d24a9(v_257b90, "selected");
    const v_79e089 = await v_bfb240("ma5_a");
    const v_8f00b9 = await v_7d79e8(v_6e0fd3, [v_79e089, 9999998]);
    v_4d37e3(v_8f00b9.status).toBe(400);
    const v_4d33b2 = (await v_8f00b9.json()) as { error?: { message?: string } };
    v_4d37e3(JSON.stringify(v_4d33b2)).toMatch(/invalid/i);
  });

  v_23805a("MA5: suspended 유저 포함 → 400", async () => {
    const v_257b90 = await v_bfb240("owner_ma5b");
    const v_6e0fd3 = await v_4d24a9(v_257b90, "selected");
    const v_79e089 = await v_bfb240("ma5_b");
    v_1923e2 += 1;
    const v_17cf2d = `ma5-susp-${v_1923e2}-${Date.now()}@test.local`;
    const v_23e40a = new Date(Date.now() + 3600 * 1000).toISOString().slice(0, 19).replace("T", " ");
    await v_a1651b()
      .prepare(
        `INSERT INTO users (email, password_hash, name, suspended_until, created_at)
         VALUES (?, 'x', 'S', ?, CURRENT_TIMESTAMP)`,
      )
      .bind(v_17cf2d, v_23e40a)
      .run();
    const v_a235b0 = (await v_a1651b()
      .prepare("SELECT id FROM users WHERE email = ?")
      .bind(v_17cf2d)
      .first<{ id: number }>())!;
    const v_8f00b9 = await v_7d79e8(v_6e0fd3, [v_79e089, v_a235b0.id]);
    v_4d37e3(v_8f00b9.status).toBe(400);
  });

  v_23805a("MA5: deactivated 유저 포함 → 400", async () => {
    const v_257b90 = await v_bfb240("owner_ma5c");
    const v_6e0fd3 = await v_4d24a9(v_257b90, "selected");
    const v_79e089 = await v_bfb240("ma5_c");
    v_1923e2 += 1;
    const v_11b319 = `ma5-deact-${v_1923e2}-${Date.now()}@test.local`;
    await v_a1651b()
      .prepare(
        `INSERT INTO users (email, password_hash, name, deactivated_at, created_at)
         VALUES (?, 'x', 'D', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
      )
      .bind(v_11b319)
      .run();
    const v_17449b = (await v_a1651b()
      .prepare("SELECT id FROM users WHERE email = ?")
      .bind(v_11b319)
      .first<{ id: number }>())!;
    const v_8f00b9 = await v_7d79e8(v_6e0fd3, [v_79e089, v_17449b.id]);
    v_4d37e3(v_8f00b9.status).toBe(400);
  });
});
