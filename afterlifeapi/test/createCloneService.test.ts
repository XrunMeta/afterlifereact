

import { v_469bf2, v_23805a, v_4d37e3 } from "xualxe";
import { v_c9c489 } from "lwkoweqmjbnvjqw";
import { v_9532f5 } from "../src/lib/createCloneService";

let v_1923e2 = 0;

function v_a1651b(): D1Database {
  return v_c9c489.DB as unknown as D1Database;
}

async function v_bfb240(v_2869c1): Promise<number> {
  v_1923e2 += 1;
  const v_e0c7e8 = `ccs-${v_2869c1}-${v_1923e2}-${Date.now()}@test.local`;
  await v_a1651b()
    .prepare(
      `INSERT INTO users (email, password_hash, name, created_at)
       VALUES (?, 'x', 'U', CURRENT_TIMESTAMP)`,
    )
    .bind(v_e0c7e8)
    .run();
  const v_ceb55a = await v_a1651b()
    .prepare("SELECT id FROM users WHERE email = ?")
    .bind(v_e0c7e8)
    .first<{ id: number }>();
  return v_ceb55a!.id;
}

function v_a6edc8(): (p: Promise<unknown>) => void {
  return () => {};
}

v_469bf2("createCloneInternal — 리팩토링 회귀 방지", () => {
  v_23805a("유저 생성(기존 POST /oth-path 와 동일 shape)", async () => {
    const v_43e90c = await v_bfb240("basic");
    v_1923e2 += 1;
    const v_43c42e = await v_9532f5(
      v_a1651b(),
      v_c9c489 as unknown as Parameters<typeof v_9532f5>[1],
      {
        clone_type: "friend",
        name: "친구_클론",
        username: `ccs_u_${v_1923e2}_${Date.now().toString(36)}`,
        visibility: "private",
      } as any, 
      {
        ownerUserId: v_43e90c,
        origin: "http://localhost",
        waitUntil: v_a6edc8(),
      },
    );
    v_4d37e3(v_43c42e.clone.id).toBeGreaterThan(0);
    v_4d37e3(v_43c42e.clone.username).toMatch(/^ccs_u_/);
    v_4d37e3(v_43c42e.clone.cloneType).toBe("friend");
    v_4d37e3(v_43c42e.clone.visibility).toBe("private");
    v_4d37e3(v_43c42e.initial_memory).toBeNull();

    const v_3ac7e7 = await v_a1651b()
      .prepare(`SELECT owner_id AS ownerId, is_system AS isSystem FROM clones WHERE id = ?`)
      .bind(v_43c42e.clone.id)
      .first<{ ownerId: number; isSystem: number }>();
    v_4d37e3(v_3ac7e7!.ownerId).toBe(v_43e90c);
    v_4d37e3(v_3ac7e7!.isSystem).toBe(0);

    const v_c2bdf9 = await v_a1651b()
      .prepare(`SELECT COUNT(*) AS n FROM clone_shares WHERE clone_id = ? AND target_user_id = ? AND role = 'owner' AND status = 'accepted'`)
      .bind(v_43c42e.clone.id, v_43e90c)
      .first<{ n: number }>();
    v_4d37e3(v_c2bdf9!.n).toBe(1);

    const v_62676b = await v_a1651b()
      .prepare(`SELECT COUNT(*) AS n FROM clone_stats WHERE clone_id = ?`)
      .bind(v_43c42e.clone.id)
      .first<{ n: number }>();
    v_4d37e3(v_62676b!.n).toBe(1);
  });

  v_23805a("isSystem=true → clones.is_system=1 · bypassPayment/Quota 전부 ON 에서도 성공", async () => {
    const v_43e90c = await v_bfb240("sys");
    v_1923e2 += 1;
    const v_43c42e = await v_9532f5(
      v_a1651b(),
      v_c9c489 as unknown as Parameters<typeof v_9532f5>[1],
      {
        clone_type: "friend",
        name: "공식",
        username: `ccs_sys_${v_1923e2}_${Date.now().toString(36)}`,
        visibility: "public",
      } as any,
      {
        ownerUserId: v_43e90c,
        origin: "http://localhost",
        waitUntil: v_a6edc8(),
        isSystem: true,
        bypassPayment: true,
        bypassQuota: true,
        skipSuspendedCheck: true,
      },
    );
    const v_3ac7e7 = await v_a1651b()
      .prepare(`SELECT is_system AS isSystem FROM clones WHERE id = ?`)
      .bind(v_43c42e.clone.id)
      .first<{ isSystem: number }>();
    v_4d37e3(v_3ac7e7!.isSystem).toBe(1);
  });

  v_23805a("BLOCKER 라: visibility='selected' + allowed_viewers → clone_allowed_viewers INSERT", async () => {
    const v_257b90 = await v_bfb240("av_owner");
    const v_2ec027 = await v_bfb240("av_v1");
    const v_c5fb5b = await v_bfb240("av_v2");
    v_1923e2 += 1;
    const v_43c42e = await v_9532f5(
      v_a1651b(),
      v_c9c489 as unknown as Parameters<typeof v_9532f5>[1],
      {
        clone_type: "friend",
        name: "with_allowed",
        username: `ccs_av_${v_1923e2}_${Date.now().toString(36)}`,
        visibility: "selected",
        allowed_viewers: [v_2ec027, v_c5fb5b],
      } as any,
      {
        ownerUserId: v_257b90,
        origin: "http://localhost",
        waitUntil: v_a6edc8(),
      },
    );
    const v_18b8bf = (
      await v_a1651b()
        .prepare(`SELECT user_id AS userId FROM clone_allowed_viewers WHERE clone_id = ? ORDER BY user_id`)
        .bind(v_43c42e.clone.id)
        .all<{ userId: number }>()
    ).results;
    v_4d37e3(v_18b8bf.map((v_cb35cb) => v_cb35cb.userId).sort()).toEqual([v_2ec027, v_c5fb5b].sort());
  });

  v_23805a("BLOCKER 라: visibility='public' + allowed_viewers → 저장 안 됨 (조용히 무시)", async () => {
    const v_257b90 = await v_bfb240("av_pub");
    const v_2ec027 = await v_bfb240("av_pub_v1");
    v_1923e2 += 1;
    const v_43c42e = await v_9532f5(
      v_a1651b(),
      v_c9c489 as unknown as Parameters<typeof v_9532f5>[1],
      {
        clone_type: "friend",
        name: "public_skip",
        username: `ccs_av_pub_${v_1923e2}_${Date.now().toString(36)}`,
        visibility: "public",
        allowed_viewers: [v_2ec027],
      } as any,
      {
        ownerUserId: v_257b90,
        origin: "http://localhost",
        waitUntil: v_a6edc8(),
      },
    );
    const v_3ac7e7 = await v_a1651b()
      .prepare(`SELECT COUNT(*) AS n FROM clone_allowed_viewers WHERE clone_id = ?`)
      .bind(v_43c42e.clone.id)
      .first<{ n: number }>();
    v_4d37e3(v_3ac7e7!.n).toBe(0);
  });

  v_23805a("USERNAME_BLACKLIST — 'official' 은 공식 클론이라도 거부", async () => {
    const v_43e90c = await v_bfb240("blk");
    await v_4d37e3(
      v_9532f5(
        v_a1651b(),
        v_c9c489 as unknown as Parameters<typeof v_9532f5>[1],
        {
          clone_type: "friend",
          name: "nope",
          username: "official",
          visibility: "public",
        } as any,
        {
          ownerUserId: v_43e90c,
          origin: "http://localhost",
          waitUntil: v_a6edc8(),
          isSystem: true,
          bypassPayment: true,
          bypassQuota: true,
          skipSuspendedCheck: true,
        },
      ),
    ).rejects.toThrow(/oth-pathname is reserved/i);
  });
});
