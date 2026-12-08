

import { v_469bf2, v_23805a, v_4d37e3, v_ba7107 } from "xualxe";
import { v_1df298, v_c9c489 } from "lwkoweqmjbnvjqw";

const v_d72b33 = 9003; 
const v_f2a4e8 = "system@afterlife.internal";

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
      `INSERT OR REPLACE INTO admin_users
         (id, email, password_hash, role, is_active)
       VALUES (?, ?, ?, 'super_admin', 1)`,
    )
    .bind(v_d72b33, "superadmin-aoc@afterlife.test", "hashed-placeholder")
    .run();

  await v_a1651b()
    .prepare(
      `INSERT OR IGNORE INTO users (email, password_hash, name, funnel_stage, created_at)
       VALUES (?, '$SYSTEM$', 'system', 'explorer', CURRENT_TIMESTAMP)`,
    )
    .bind(v_f2a4e8)
    .run();
});

async function v_b8849a(v_4d33b2, v_62c866): Promise<Response> {
  const v_21cc31 = await v_5d5cfb();

  const v_b24339 = v_62c866 ?? `aoc-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return v_1df298.fetch("http://localhost/oth-path", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${v_21cc31}`,
      "Content-Type": "application/json",
      "X-Idempotency-Key": v_b24339,
    },
    body: JSON.stringify(v_4d33b2),
  });
}

v_469bf2("POST /oth-path", () => {
  v_23805a("성공 — is_system=1 + owner_id=시스템유저 로 저장", async () => {
    v_1923e2 += 1;
    const v_556427 = `offclone_${v_1923e2}_${Date.now().toString(36)}`;
    const v_8f00b9 = await v_b8849a({
      clone_type: "friend",
      name: "공식 클론 1",
      username: v_556427,
      visibility: "public",
    });
    v_4d37e3(v_8f00b9.status).toBe(201);
    const v_4d33b2 = (await v_8f00b9.json()) as {
      clone: { id: number; username: string; cloneType: string; visibility: string };
    };
    v_4d37e3(v_4d33b2.clone.username).toBe(v_556427);
    v_4d37e3(v_4d33b2.clone.cloneType).toBe("friend");
    v_4d37e3(v_4d33b2.clone.visibility).toBe("public");

    const v_3ac7e7 = await v_a1651b()
      .prepare(
        `SELECT c.is_system AS isSystem, u.email AS ownerEmail
           FROM clones c JOIN users u ON u.id = c.owner_id
          WHERE c.id = ?`,
      )
      .bind(v_4d33b2.clone.id)
      .first<{ isSystem: number; ownerEmail: string }>();
    v_4d37e3(v_3ac7e7!.isSystem).toBe(1);
    v_4d37e3(v_3ac7e7!.ownerEmail).toBe(v_f2a4e8);
  });

  v_23805a("ownerUserId 지정 가능 — 시스템 유저가 아닌 특정 계정으로도 생성", async () => {
    v_1923e2 += 1;

    const v_e0c7e8 = `off-owner-${v_1923e2}-${Date.now()}@test.local`;
    await v_a1651b()
      .prepare(`INSERT INTO users (email, password_hash, name, created_at) VALUES (?, 'x', 'O', CURRENT_TIMESTAMP)`)
      .bind(v_e0c7e8)
      .run();
    const v_ceb55a = await v_a1651b()
      .prepare("SELECT id FROM users WHERE email = ?")
      .bind(v_e0c7e8)
      .first<{ id: number }>();

    const v_556427 = `offclone_o_${v_1923e2}_${Date.now().toString(36)}`;
    const v_8f00b9 = await v_b8849a({
      clone_type: "friend",
      name: "owner 지정",
      username: v_556427,
      visibility: "public",
      ownerUserId: v_ceb55a!.id,
    });
    v_4d37e3(v_8f00b9.status).toBe(201);
    const v_4d33b2 = (await v_8f00b9.json()) as { clone: { id: number } };
    const v_3ac7e7 = await v_a1651b()
      .prepare(`SELECT owner_id AS ownerId, is_system AS isSystem FROM clones WHERE id = ?`)
      .bind(v_4d33b2.clone.id)
      .first<{ ownerId: number; isSystem: number }>();
    v_4d37e3(v_3ac7e7!.ownerId).toBe(v_ceb55a!.id);
    v_4d37e3(v_3ac7e7!.isSystem).toBe(1);
  });

  v_23805a("username='official' 은 블랙리스트 — 400", async () => {
    const v_8f00b9 = await v_b8849a({
      clone_type: "friend",
      name: "nope",
      username: "official",
      visibility: "public",
    });
    v_4d37e3(v_8f00b9.status).toBe(400);
  });

  v_23805a("인증 없으면 401", async () => {
    const v_8f00b9 = await v_1df298.fetch("http://localhost/oth-path", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Idempotency-Key": "aoc-noauth-1" },
      body: JSON.stringify({
        clone_type: "friend",
        name: "x",
        username: "x_" + Date.now().toString(36),
        visibility: "public",
      }),
    });
    v_4d37e3([401, 403]).toContain(v_8f00b9.status);
  });

  v_23805a("M1: suspended owner → 400", async () => {
    v_1923e2 += 1;
    const v_e0c7e8 = `off-susp-${v_1923e2}-${Date.now()}@test.local`;

    const v_23e40a = new Date(Date.now() + 3600 * 1000).toISOString().slice(0, 19).replace("T", " ");
    await v_a1651b()
      .prepare(
        `INSERT INTO users (email, password_hash, name, suspended_until, created_at)
         VALUES (?, 'x', 'S', ?, CURRENT_TIMESTAMP)`,
      )
      .bind(v_e0c7e8, v_23e40a)
      .run();
    const v_ceb55a = await v_a1651b()
      .prepare("SELECT id FROM users WHERE email = ?")
      .bind(v_e0c7e8)
      .first<{ id: number }>();

    const v_8f00b9 = await v_b8849a({
      clone_type: "friend",
      name: "nope",
      username: `offclone_susp_${v_1923e2}_${Date.now().toString(36)}`,
      visibility: "public",
      ownerUserId: v_ceb55a!.id,
    });
    v_4d37e3(v_8f00b9.status).toBe(400);
    const v_4d33b2 = (await v_8f00b9.json()) as { error?: { message?: string } };
    v_4d37e3(JSON.stringify(v_4d33b2)).toMatch(/suspend/i);
  });

  v_23805a("M1: deactivated owner → 400", async () => {
    v_1923e2 += 1;
    const v_e0c7e8 = `off-deact-${v_1923e2}-${Date.now()}@test.local`;
    await v_a1651b()
      .prepare(
        `INSERT INTO users (email, password_hash, name, deactivated_at, created_at)
         VALUES (?, 'x', 'D', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
      )
      .bind(v_e0c7e8)
      .run();
    const v_ceb55a = await v_a1651b()
      .prepare("SELECT id FROM users WHERE email = ?")
      .bind(v_e0c7e8)
      .first<{ id: number }>();

    const v_8f00b9 = await v_b8849a({
      clone_type: "friend",
      name: "nope",
      username: `offclone_deact_${v_1923e2}_${Date.now().toString(36)}`,
      visibility: "public",
      ownerUserId: v_ceb55a!.id,
    });
    v_4d37e3(v_8f00b9.status).toBe(400);
  });

  v_23805a("M4: idempotency — 동일 키로 재전송 시 중복 생성 안 됨", async () => {
    v_1923e2 += 1;
    const v_62c866 = `aoc-idem-${v_1923e2}-${Date.now().toString(36)}`;
    const v_556427 = `offclone_idem_${v_1923e2}_${Date.now().toString(36)}`;
    const v_931bf0 = {
      clone_type: "friend",
      name: "idem_test",
      username: v_556427,
      visibility: "public",
    };
    const v_2d1eeb = await v_b8849a(v_931bf0, v_62c866);
    v_4d37e3(v_2d1eeb.status).toBe(201);
    const v_cd6092 = (await v_2d1eeb.json()) as { clone: { id: number; username: string } };

    const v_b96973 = await v_b8849a(v_931bf0, v_62c866);
    v_4d37e3(v_b96973.status).toBe(201);
    const v_64103e = (await v_b96973.json()) as { clone: { id: number; username: string } };

    v_4d37e3(v_64103e.clone.id).toBe(v_cd6092.clone.id);

    const v_b48c77 = await v_a1651b()
      .prepare(`SELECT COUNT(*) AS n FROM clones WHERE username = ?`)
      .bind(v_556427)
      .first<{ n: number }>();
    v_4d37e3(v_b48c77!.n).toBe(1);
  });

  v_23805a("M4: idempotency key 없으면 400", async () => {
    const v_21cc31 = await v_5d5cfb();
    const v_8f00b9 = await v_1df298.fetch("http://localhost/oth-path", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${v_21cc31}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        clone_type: "friend",
        name: "nokey",
        username: `offclone_nokey_${Date.now().toString(36)}`,
        visibility: "public",
      }),
    });
    v_4d37e3(v_8f00b9.status).toBe(400);
  });
});
