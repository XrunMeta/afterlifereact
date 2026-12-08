

import { v_469bf2, v_23805a, v_4d37e3, v_ba7107 } from "xualxe";
import { v_1df298, v_c9c489 } from "lwkoweqmjbnvjqw";

const v_d72b33 = 9005;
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
    .bind(v_d72b33, "superadmin-acg@afterlife.test", "hashed-placeholder")
    .run();
});

async function v_bfb240(v_2869c1): Promise<number> {
  v_1923e2 += 1;
  const v_e0c7e8 = `acg-${v_2869c1}-${v_1923e2}-${Date.now()}@test.local`;
  await v_a1651b()
    .prepare(`INSERT INTO users (email, password_hash, name, created_at) VALUES (?, 'x', 'U', CURRENT_TIMESTAMP)`)
    .bind(v_e0c7e8)
    .run();
  return (await v_a1651b().prepare("SELECT id FROM users WHERE email = ?").bind(v_e0c7e8).first<{ id: number }>())!.id;
}

async function v_2adc1d(v_389afb): Promise<Response> {
  const v_21cc31 = await v_5d5cfb();
  return v_1df298.fetch(`http://localhost/oth-path${v_389afb}`, {
    headers: { Authorization: `Bearer ${v_21cc31}` },
  });
}

v_469bf2("GET /oth-path — full shape", () => {
  v_23805a("avatar_url · l1_profile(parsed) · voice_preset_id · interests · allowed_viewers 포함", async () => {
    const v_257b90 = await v_bfb240("owner");
    const v_2ec027 = await v_bfb240("v1");
    const v_c5fb5b = await v_bfb240("v2");
    v_1923e2 += 1;
    const v_556427 = `acg_full_${v_1923e2}_${Date.now().toString(36)}`;

    const v_020b4b = JSON.stringify({
      attrs: { tone: "친근함" },
      notes: "note",
      personality_core: "밝음",
      tone: "반말",
      knowledge: [{ key: "_free_1", q: null, a: "hello", updated_at: Date.now() }],
    });
    await v_a1651b()
      .prepare(
        `INSERT INTO clones
           (owner_id, name, username, clone_type, visibility,
            avatar_url, cover_image_url, category, relation,
            l1_profile, voice_preset_id, voice_clone_job_id,
            idle_video_url, voice_se_url, created_at)
         VALUES (?, 'ACG Clone', ?, 'friend', 'selected',
                 'https://example.com/avatar.png',
                 'https://example.com/cover.png',
                 'friends', '친구',
                 ?, 7, '11111111-1111-1111-1111-111111111111',
                 'https://example.com/idle.mp4', 'https://example.com/voice.wav',
                 CURRENT_TIMESTAMP)`,
      )
      .bind(v_257b90, v_556427, v_020b4b)
      .run();
    const v_3f4e2e = (await v_a1651b()
      .prepare("SELECT id FROM clones WHERE username = ?")
      .bind(v_556427)
      .first<{ id: number }>())!;

    await v_a1651b()
      .prepare(`INSERT INTO clone_interests (clone_id, interest) VALUES (?, '게임'), (?, '여행')`)
      .bind(v_3f4e2e.id, v_3f4e2e.id)
      .run();
    await v_a1651b()
      .prepare(`INSERT INTO clone_allowed_viewers (clone_id, user_id) VALUES (?, ?), (?, ?)`)
      .bind(v_3f4e2e.id, v_2ec027, v_3f4e2e.id, v_c5fb5b)
      .run();

    const v_8f00b9 = await v_2adc1d(v_3f4e2e.id);
    v_4d37e3(v_8f00b9.status).toBe(200);
    const v_4d33b2 = (await v_8f00b9.json()) as {
      id: number;
      username: string;
      avatar_url: string;
      cover_image_url: string;
      category: string;
      relation: string;
      voice_preset_id: number;
      voice_clone_job_id: string;
      idle_video_url: string;
      voice_se_url: string;
      interests: string[];
      allowed_viewers: number[];
      l1_profile: { attrs: Record<string, string>; notes: string; knowledge: unknown[] } | null;
      visibility: string;
    };

    v_4d37e3(v_4d33b2.id).toBe(v_3f4e2e.id);
    v_4d37e3(v_4d33b2.username).toBe(v_556427);
    v_4d37e3(v_4d33b2.avatar_url).toBe("https://example.com/avatar.png");
    v_4d37e3(v_4d33b2.cover_image_url).toBe("https://example.com/cover.png");
    v_4d37e3(v_4d33b2.category).toBe("friends");
    v_4d37e3(v_4d33b2.relation).toBe("친구");
    v_4d37e3(v_4d33b2.voice_preset_id).toBe(7);
    v_4d37e3(v_4d33b2.voice_clone_job_id).toBe("11111111-1111-1111-1111-111111111111");
    v_4d37e3(v_4d33b2.idle_video_url).toBe("https://example.com/idle.mp4");
    v_4d37e3(v_4d33b2.voice_se_url).toBe("https://example.com/voice.wav");
    v_4d37e3(v_4d33b2.interests.sort()).toEqual(["게임", "여행"]);
    v_4d37e3(v_4d33b2.allowed_viewers.sort()).toEqual([v_2ec027, v_c5fb5b].sort());
    v_4d37e3(v_4d33b2.l1_profile).not.toBeNull();
    v_4d37e3(v_4d33b2.l1_profile!.attrs).toEqual({ tone: "친근함" });
    v_4d37e3(v_4d33b2.l1_profile!.notes).toBe("note");
    v_4d37e3(v_4d33b2.visibility).toBe("selected");
  });

  v_23805a("l1_profile 없는 클론 → l1_profile=null", async () => {
    const v_257b90 = await v_bfb240("no_l1");
    v_1923e2 += 1;
    const v_556427 = `acg_nol1_${v_1923e2}_${Date.now().toString(36)}`;
    await v_a1651b()
      .prepare(
        `INSERT INTO clones (owner_id, name, username, clone_type, visibility, created_at)
         VALUES (?, 'N', ?, 'friend', 'public', CURRENT_TIMESTAMP)`,
      )
      .bind(v_257b90, v_556427)
      .run();
    const v_3f4e2e = (await v_a1651b()
      .prepare("SELECT id FROM clones WHERE username = ?")
      .bind(v_556427)
      .first<{ id: number }>())!;
    const v_8f00b9 = await v_2adc1d(v_3f4e2e.id);
    v_4d37e3(v_8f00b9.status).toBe(200);
    const v_4d33b2 = (await v_8f00b9.json()) as {
      l1_profile: unknown;
      interests: string[];
      allowed_viewers: number[];
    };
    v_4d37e3(v_4d33b2.l1_profile).toBeNull();
    v_4d37e3(v_4d33b2.interests).toEqual([]);
    v_4d37e3(v_4d33b2.allowed_viewers).toEqual([]);
  });

  v_23805a("없는 clone id → 404", async () => {
    const v_8f00b9 = await v_2adc1d(99999991);
    v_4d37e3(v_8f00b9.status).toBe(404);
  });
});
