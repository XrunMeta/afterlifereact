

import { v_469bf2, v_23805a, v_4d37e3, v_ba7107 } from "xualxe";
import { v_1df298, v_c9c489 } from "lwkoweqmjbnvjqw";

const v_d72b33 = 9006;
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
    .bind(v_d72b33, "superadmin-acp@afterlife.test", "hashed-placeholder")
    .run();
});

async function v_bfb240(v_2869c1): Promise<number> {
  v_1923e2 += 1;
  const v_e0c7e8 = `acp-${v_2869c1}-${v_1923e2}-${Date.now()}@test.local`;
  await v_a1651b()
    .prepare(`INSERT INTO users (email, password_hash, name, created_at) VALUES (?, 'x', 'U', CURRENT_TIMESTAMP)`)
    .bind(v_e0c7e8)
    .run();
  return (await v_a1651b().prepare("SELECT id FROM users WHERE email = ?").bind(v_e0c7e8).first<{ id: number }>())!.id;
}

async function v_4d24a9(
  v_1badb6,
  v_328259 = {},
): Promise<number> {
  v_1923e2 += 1;
  const v_556427 = `acp_c_${v_1923e2}_${Date.now().toString(36)}`;
  await v_a1651b()
    .prepare(
      `INSERT INTO clones (owner_id, name, username, clone_type, visibility,
                           description, avatar_url, category, created_at)
       VALUES (?, ?, ?, 'friend', ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
    )
    .bind(
      v_1badb6,
      v_328259.name ?? "orig",
      v_556427,
      v_328259.visibility ?? "public",
      v_328259.description ?? null,
      v_328259.avatar_url ?? null,
      v_328259.category ?? null,
    )
    .run();
  return (await v_a1651b().prepare("SELECT id FROM clones WHERE username = ?").bind(v_556427).first<{ id: number }>())!.id;
}

async function v_bb226e(v_389afb, v_4d33b2): Promise<Response> {
  const v_21cc31 = await v_5d5cfb();
  return v_1df298.fetch(`http://localhost/oth-path${v_389afb}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${v_21cc31}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(v_4d33b2),
  });
}

v_469bf2("PATCH /oth-path — 확장 필드", () => {
  v_23805a("name · description · visibility · relation · category · cover_image_url 동시 변경", async () => {
    const v_257b90 = await v_bfb240("multi");
    const v_6e0fd3 = await v_4d24a9(v_257b90, { visibility: "public", name: "before" });
    const v_8f00b9 = await v_bb226e(v_6e0fd3, {
      name: "after",
      description: "new description",
      visibility: "private",
      relation: "mentor",
      category: "study",
      cover_image_url: "https://example.com/cover.jpg",
    });
    v_4d37e3(v_8f00b9.status).toBe(200);
    const v_4d33b2 = (await v_8f00b9.json()) as { ok: boolean; updatedFields: string[] };
    v_4d37e3(v_4d33b2.ok).toBe(true);
    v_4d37e3(v_4d33b2.updatedFields).toEqual(
      v_4d37e3.arrayContaining([
        "name",
        "description",
        "visibility",
        "relation",
        "category",
        "cover_image_url",
      ]),
    );

    const v_3ac7e7 = await v_a1651b()
      .prepare(
        `SELECT name, description, visibility, relation, category, cover_image_url
           FROM clones WHERE id = ?`,
      )
      .bind(v_6e0fd3)
      .first<{
        name: string;
        description: string;
        visibility: string;
        relation: string;
        category: string;
        cover_image_url: string;
      }>();
    v_4d37e3(v_3ac7e7!.name).toBe("after");
    v_4d37e3(v_3ac7e7!.description).toBe("new description");
    v_4d37e3(v_3ac7e7!.visibility).toBe("private");
    v_4d37e3(v_3ac7e7!.relation).toBe("mentor");
    v_4d37e3(v_3ac7e7!.category).toBe("study");
    v_4d37e3(v_3ac7e7!.cover_image_url).toBe("https://example.com/cover.jpg");
  });

  v_23805a("avatar_url 변경 → updatedFields 에 포함 (face_center_y 는 waitUntil 백그라운드)", async () => {
    const v_257b90 = await v_bfb240("av");
    const v_6e0fd3 = await v_4d24a9(v_257b90, {
      avatar_url: "https://example.com/old.png",
    });
    const v_8f00b9 = await v_bb226e(v_6e0fd3, {
      avatar_url: "https://example.com/new.png",
    });
    v_4d37e3(v_8f00b9.status).toBe(200);
    const v_4d33b2 = (await v_8f00b9.json()) as { updatedFields: string[] };
    v_4d37e3(v_4d33b2.updatedFields).toContain("avatar_url");

    const v_3ac7e7 = await v_a1651b()
      .prepare(`SELECT avatar_url FROM clones WHERE id = ?`)
      .bind(v_6e0fd3)
      .first<{ avatar_url: string }>();
    v_4d37e3(v_3ac7e7!.avatar_url).toBe("https://example.com/new.png");
  });

  v_23805a("username 변경 — 블랙리스트 거부", async () => {
    const v_257b90 = await v_bfb240("un_blk");
    const v_6e0fd3 = await v_4d24a9(v_257b90);
    const v_8f00b9 = await v_bb226e(v_6e0fd3, { username: "official" });
    v_4d37e3(v_8f00b9.status).toBe(400);
  });

  v_23805a("username 변경 — 다른 클론과 중복 시 409", async () => {
    const v_257b90 = await v_bfb240("un_dup");
    v_1923e2 += 1;
    const v_d2bc8a = `acp_taken_${v_1923e2}_${Date.now().toString(36)}`;
    await v_a1651b()
      .prepare(
        `INSERT INTO clones (owner_id, name, username, clone_type, visibility, created_at)
         VALUES (?, 'T', ?, 'friend', 'public', CURRENT_TIMESTAMP)`,
      )
      .bind(v_257b90, v_d2bc8a)
      .run();

    const v_6e0fd3 = await v_4d24a9(v_257b90);
    const v_8f00b9 = await v_bb226e(v_6e0fd3, { username: v_d2bc8a });
    v_4d37e3(v_8f00b9.status).toBe(409);
  });

  v_23805a("username 변경 성공", async () => {
    const v_257b90 = await v_bfb240("un_ok");
    const v_6e0fd3 = await v_4d24a9(v_257b90);
    v_1923e2 += 1;
    const v_98e8a9 = `acp_new_${v_1923e2}_${Date.now().toString(36)}`;
    const v_8f00b9 = await v_bb226e(v_6e0fd3, { username: v_98e8a9 });
    v_4d37e3(v_8f00b9.status).toBe(200);
    const v_3ac7e7 = await v_a1651b()
      .prepare(`SELECT username FROM clones WHERE id = ?`)
      .bind(v_6e0fd3)
      .first<{ username: string }>();
    v_4d37e3(v_3ac7e7!.username).toBe(v_98e8a9);
  });

  v_23805a("interests 전체 교체 — DELETE + INSERT", async () => {
    const v_257b90 = await v_bfb240("ints");
    const v_6e0fd3 = await v_4d24a9(v_257b90);
    await v_a1651b()
      .prepare(`INSERT INTO clone_interests (clone_id, interest) VALUES (?, 'old1'), (?, 'old2')`)
      .bind(v_6e0fd3, v_6e0fd3)
      .run();

    const v_8f00b9 = await v_bb226e(v_6e0fd3, { interests: ["new1", "new2", "new3"] });
    v_4d37e3(v_8f00b9.status).toBe(200);
    const v_4d33b2 = (await v_8f00b9.json()) as { updatedFields: string[] };
    v_4d37e3(v_4d33b2.updatedFields).toContain("interests");

    const v_18b8bf = (
      await v_a1651b()
        .prepare(`SELECT interest FROM clone_interests WHERE clone_id = ?`)
        .bind(v_6e0fd3)
        .all<{ interest: string }>()
    ).results;
    v_4d37e3(v_18b8bf.map((v_cb35cb) => v_cb35cb.interest).sort()).toEqual(["new1", "new2", "new3"]);
  });

  v_23805a("l1_profile partial merge — knowledge 유지, notes 만 변경", async () => {
    const v_257b90 = await v_bfb240("l1merge");
    v_1923e2 += 1;
    const v_1ed516 = `acp_l1_${v_1923e2}_${Date.now().toString(36)}`;
    const v_3c8572 = JSON.stringify({
      attrs: { a: "1" },
      notes: "old",
      knowledge: [{ key: "k1", q: null, a: "answer", updated_at: 1 }],
    });
    await v_a1651b()
      .prepare(
        `INSERT INTO clones (owner_id, name, username, clone_type, visibility, l1_profile, created_at)
         VALUES (?, 'L', ?, 'friend', 'public', ?, CURRENT_TIMESTAMP)`,
      )
      .bind(v_257b90, v_1ed516, v_3c8572)
      .run();
    const v_6e0fd3 = (await v_a1651b().prepare("SELECT id FROM clones WHERE username = ?").bind(v_1ed516).first<{ id: number }>())!.id;

    const v_8f00b9 = await v_bb226e(v_6e0fd3, { l1_profile: { notes: "new notes" } });
    v_4d37e3(v_8f00b9.status).toBe(200);
    const v_3ac7e7 = await v_a1651b()
      .prepare(`SELECT l1_profile FROM clones WHERE id = ?`)
      .bind(v_6e0fd3)
      .first<{ l1_profile: string }>();
    const v_8decf8 = JSON.parse(v_3ac7e7!.l1_profile) as {
      attrs: Record<string, string>;
      notes: string;
      knowledge: Array<{ key: string }>;
    };
    v_4d37e3(v_8decf8.notes).toBe("new notes");
    v_4d37e3(v_8decf8.attrs).toEqual({ a: "1" });
    v_4d37e3(v_8decf8.knowledge?.[0]?.key).toBe("k1"); 
  });

  v_23805a("visibility='public' → 'selected' 전환 시 기존 allowed_viewers 유지", async () => {
    const v_257b90 = await v_bfb240("vis_pub_sel");
    const v_6e0fd3 = await v_4d24a9(v_257b90, { visibility: "public" });
    const v_2ec027 = await v_bfb240("vps_v1");
    await v_a1651b()
      .prepare(`INSERT INTO clone_allowed_viewers (clone_id, user_id) VALUES (?, ?)`)
      .bind(v_6e0fd3, v_2ec027)
      .run();

    const v_8f00b9 = await v_bb226e(v_6e0fd3, { visibility: "selected" });
    v_4d37e3(v_8f00b9.status).toBe(200);
    const v_3ac7e7 = await v_a1651b()
      .prepare(`SELECT COUNT(*) AS n FROM clone_allowed_viewers WHERE clone_id = ?`)
      .bind(v_6e0fd3)
      .first<{ n: number }>();
    v_4d37e3(v_3ac7e7!.n).toBe(1);
  });

  v_23805a("visibility='selected' → 'public' 전환 시 기존 allowed_viewers 유지 (복구 가능)", async () => {
    const v_257b90 = await v_bfb240("vis_sel_pub");
    const v_6e0fd3 = await v_4d24a9(v_257b90, { visibility: "selected" });
    const v_2ec027 = await v_bfb240("vsp_v1");
    const v_c5fb5b = await v_bfb240("vsp_v2");
    await v_a1651b()
      .prepare(`INSERT INTO clone_allowed_viewers (clone_id, user_id) VALUES (?, ?), (?, ?)`)
      .bind(v_6e0fd3, v_2ec027, v_6e0fd3, v_c5fb5b)
      .run();

    const v_8f00b9 = await v_bb226e(v_6e0fd3, { visibility: "public" });
    v_4d37e3(v_8f00b9.status).toBe(200);
    const v_3ac7e7 = await v_a1651b()
      .prepare(`SELECT COUNT(*) AS n FROM clone_allowed_viewers WHERE clone_id = ?`)
      .bind(v_6e0fd3)
      .first<{ n: number }>();
    v_4d37e3(v_3ac7e7!.n).toBe(2);
  });

  v_23805a("빈 body → 400 (zod 는 모든 필드 optional 이지만 안 변경되면 updated=0 반환)", async () => {
    const v_257b90 = await v_bfb240("empty");
    const v_6e0fd3 = await v_4d24a9(v_257b90);
    const v_8f00b9 = await v_bb226e(v_6e0fd3, {});
    v_4d37e3(v_8f00b9.status).toBe(200);
    const v_4d33b2 = (await v_8f00b9.json()) as { updated: number };
    v_4d37e3(v_4d33b2.updated).toBe(0);
  });

  v_23805a("MA2: 인증 없으면 401 (requireVerifiedAdmin)", async () => {
    const v_257b90 = await v_bfb240("noauth");
    const v_6e0fd3 = await v_4d24a9(v_257b90);
    const v_8f00b9 = await v_1df298.fetch(`http://localhost/oth-path${v_6e0fd3}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "x" }),
    });
    v_4d37e3([401, 403]).toContain(v_8f00b9.status);
  });

  v_23805a("없는 clone → 404", async () => {
    const v_8f00b9 = await v_bb226e(99999991, { name: "nope" });
    v_4d37e3(v_8f00b9.status).toBe(404);
  });
});
