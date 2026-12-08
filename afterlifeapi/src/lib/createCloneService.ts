

import type { v_437670 } from "zmui";
import { v_3ebe58 } from "./errors";
import { v_1f4ea7 } from "./validate";
import { v_74defc } from "./logger";
import { v_916830 } from "./appConfig";
import { v_9c8187, v_55eb2a } from "./memoryStore";
import { v_041f8e, v_4b949c, v_5193f8, v_f64843 } from "./assetJobs";
import { v_97e705 } from "./vision";
import { v_492f0a, v_67dc73 } from "./prebuildClient";
import { v_842ce7 } from "./guideJob";
import { v_0b44ec } from "./personaQuestions";
import { v_c226a5 } from "./notify";
import { v_6fcc82 } from "./notificationTemplates";
import { v_8cf86b } from "./utils";
import type { v_de0a25, v_273a0c } from "./env";

const v_3a8949 = v_1f4ea7.enum(["memlow", "friend", "mentor", "celeb"]);
const v_818579 = v_1f4ea7.enum(["public", "private", "followers", "selected"]);

export const v_d2663f = new Set([
  "admin", "administrator", "root", "staff", "system", "support",
  "help", "official", "afterlife", "api", "null", "undefined",
  "anonymous", "mod", "moderator", "owner",
]);
export const v_496c2d = 32 * 1024; 

export const v_3ea364 = v_1f4ea7.object({
  attrs: v_1f4ea7.record(v_1f4ea7.string(), v_1f4ea7.string()),
  notes: v_1f4ea7.string().max(4000).default(''),
  personality_core: v_1f4ea7.string().max(500).optional(),
  tone: v_1f4ea7.string().max(500).optional(),
});

export const v_a1f09b = v_1f4ea7.object({
  age: v_1f4ea7.string().max(20).optional(),
  gender: v_1f4ea7.string().max(20).optional(),
  mbti: v_1f4ea7.string().max(10).optional(),
  personaTypes: v_1f4ea7.array(v_1f4ea7.string().max(20)).max(8).optional(),
}).optional();

export const v_c79d41 = v_1f4ea7.object({
  clone_type: v_3a8949.default("friend"),
  name: v_1f4ea7.string().min(1).max(80),
  username: v_1f4ea7
    .string()
    .min(3)
    .max(30)
    .regex(/^[a-z0-9_]+$/, "username must be lowercase alphanumeric + underscore"),
  description: v_1f4ea7.string().max(2000).optional(),
  category: v_1f4ea7.string().max(40).optional(),
  visibility: v_818579.default("private"),
  avatar_url: v_1f4ea7.url().max(500).optional(),
  cover_image_url: v_1f4ea7.url().max(500).optional(),
  voice_preset_id: v_1f4ea7.number().int().positive().optional(),
  interests: v_1f4ea7.array(v_1f4ea7.string().min(1).max(40)).max(20).optional(),
  memlow_profile: v_1f4ea7.record(v_1f4ea7.string(), v_1f4ea7.unknown()).optional(),
  l1_profile: v_3ea364.optional(),
  persona: v_a1f09b,
  pin: v_1f4ea7.string().regex(/^\d{6}$/).optional(),
  personaAnswers: v_1f4ea7.record(
    v_1f4ea7.string().regex(/^[a-zA-Z0-9_]{1,50}$/),
    v_1f4ea7.string().max(500),
  ).optional(),
  relation: v_1f4ea7.string().max(40).optional(),
  idle_video_job_id: v_1f4ea7.string().uuid().optional(),
  voice_clone_job_id: v_1f4ea7.string().uuid().optional(),
  pipeline: v_1f4ea7.enum(["musetalk", "echomimic_v3", "viseme_playback", "threed"]).optional(),
  face_center_y: v_1f4ea7.number().min(0).max(1).nullable().optional(),

  allowed_viewers: v_1f4ea7.array(v_1f4ea7.number().int().positive()).max(200).optional(),
});

export type CreateCloneInput = v_1f4ea7.infer<typeof v_c79d41>;

const v_34d2d5 = new Set(["oth-user@example.invalid", "oth-test@example.invalid"]);
export const v_d548ed = (v_9e86fd): boolean => !!v_9e86fd && v_34d2d5.has(v_9e86fd);
export const v_8e9814 = 0.05;

export function v_8beace(
  v_694b25,
  v_5ed063,
): Record<string, unknown> | null {
  const v_835b82 = !!v_694b25;
  const v_94f955 = !!v_5ed063 && Object.values(v_5ed063).some(
    (v_81e2ef) => v_81e2ef !== undefined && (Array.isArray(v_81e2ef) ? v_81e2ef.length > 0 : true),
  );
  if (!v_835b82 && !v_94f955) return null;

  const v_3555ae = { ...(v_694b25?.attrs ?? {}) };
  if (v_5ed063?.age) v_3555ae.age = v_5ed063.age;
  if (v_5ed063?.gender) v_3555ae.gender = v_5ed063.gender;
  if (v_5ed063?.mbti) v_3555ae.mbti = v_5ed063.mbti;

  const v_020b4b = { attrs: v_3555ae, notes: v_694b25?.notes ?? "" };
  if (v_694b25?.personality_core) v_020b4b.personality_core = v_694b25.personality_core;
  else {
    const v_a6872a = v_5ed063?.personaTypes ?? [];
    if (v_a6872a.length) v_020b4b.personality_core = `${v_a6872a.join(", ")} 성향`;
  }
  if (v_694b25?.tone) v_020b4b.tone = v_694b25.tone;
  return v_020b4b;
}

export interface CreateCloneOptions {

  ownerUserId: number;

  origin: string;

  waitUntil: (p: Promise<unknown>) => void;

  bypassPayment?: boolean;

  bypassQuota?: boolean;

  isSystem?: boolean;

  skipSuspendedCheck?: boolean;

  activityCtx?: v_437670<v_de0a25>;
}

export interface CreateCloneResult {
  clone: {
    id: number;
    name: string;
    username: string;
    cloneType: string;
    visibility: string;
    createdAt: string;
  };
  initial_memory: { ctx_key: string; shared_key: string } | null;
}

export async function v_9532f5(
  v_a1651b,
  env: v_273a0c,
  v_bbda62,
  v_b36f96,
): Promise<CreateCloneResult> {
  const { ownerUserId: v_07de05, origin: v_f17108, waitUntil: v_b40686 } = v_b36f96;
  const v_4d33b2 = v_bbda62;
  const v_43e90c = v_07de05;

  if (!v_b36f96.skipSuspendedCheck) {
    const v_a235b0 = await v_a1651b
      .prepare(
        `SELECT suspended_until FROM users
          WHERE id = ? AND suspended_until IS NOT NULL
            AND suspended_until > datetime('now')`,
      )
      .bind(v_43e90c)
      .first<{ suspended_until: string }>();
    if (v_a235b0) {
      throw new v_3ebe58(
        "FORBIDDEN",
        "신고 누적으로 계정이 일시 비활성화되어 페르소나를 생성할 수 없어요.",
        { suspendedUntil: v_a235b0.suspended_until },
      );
    }
  }

  if (v_d2663f.has(v_4d33b2.username)) {
    throw new v_3ebe58("VALIDATION_FAILED", "username is reserved.");
  }
  if (v_4d33b2.memlow_profile) {
    const v_05b441 = new TextEncoder().encode(JSON.stringify(v_4d33b2.memlow_profile)).length;
    if (v_05b441 > v_496c2d) {
      throw new v_3ebe58(
        "VALIDATION_FAILED",
        `memlow_profile too large (${v_05b441}B > ${v_496c2d}B).`,
      );
    }
  }

  if (!v_b36f96.bypassQuota || !v_b36f96.bypassPayment) {
    const v_3c8572 = await v_a1651b
      .prepare(

        `SELECT COUNT(*) AS n FROM clones
          WHERE owner_id = ?
            AND (deletion_state = 'active')`,
      )
      .bind(v_43e90c)
      .first<{ n: number }>();
    const v_faa47d = v_3c8572?.n ?? 0;

    if (!v_b36f96.bypassQuota && v_faa47d >= 100) {
      throw new v_3ebe58(
        "QUOTA_EXCEEDED",
        "최대 페르소나 개수(100개)에 도달했어요.",
      );
    }

    if (!v_b36f96.bypassPayment && v_faa47d >= 1) {

      const v_b32680 = await v_a1651b
        .prepare(`SELECT email FROM users WHERE id = ?`)
        .bind(v_43e90c)
        .first<{ email: string | null }>();
      const v_2ab8bf = v_d548ed(v_b32680?.email)
        ? v_8e9814
        : await v_916830(v_c9c489);

      const v_b702a8 =
        String((v_c9c489 as unknown as { CLONE_PAYMENT_BYPASS?: string }).CLONE_PAYMENT_BYPASS ?? "") === "1";
      if (!v_b702a8 && !v_4d33b2.pin) {
        throw new v_3ebe58("PAYMENT_REQUIRED", "Persona creation requires payment.", {
          priceXrun: v_2ab8bf,
          message: `2번째 페르소나부터 ${v_2ab8bf} XRUN 이 부과됩니다.`,
        });
      }
      const v_1111d7 = (v_c9c489 as unknown as { DEV_PAYMENT_BYPASS_PIN?: string }).DEV_PAYMENT_BYPASS_PIN;
      if (v_b702a8) {
        console.warn(
          "[T-155][CLONE_PAYMENT_BYPASS] persona creation fully bypassed — no PIN/transfer/settlement, userId=",
          v_43e90c,
        );
      } else if (!v_1111d7 || v_4d33b2.pin !== v_1111d7) {
        const v_72b02d = v_c9c489.COMPANY_CHARGE_WALLET;
        if (!v_72b02d) {
          throw new v_3ebe58("INTERNAL_ERROR", "Server missing COMPANY_CHARGE_WALLET configuration.");
        }
        const v_3645f3 = await v_a1651b
          .prepare(`SELECT xrun_member_id FROM users WHERE id = ?`)
          .bind(v_43e90c)
          .first<{ xrun_member_id: number | null }>();
        if (!v_3645f3?.xrun_member_id) {
          throw new v_3ebe58("CONFLICT", "xrun 계정이 연동되어 있지 않아요.");
        }
        const v_a832b3 = Number(v_c9c489.PAYMENT_CURRENCY ?? "18") || 18;
        const { externalTransferSplit: v_7a6fc0 } = await import("./xrun");
        const v_e69235 = await v_7a6fc0(v_c9c489, {
          fromMember: v_3645f3.xrun_member_id,
          recipients: [{ toAddress: v_72b02d, amount: String(v_2ab8bf) }],
          currency: v_a832b3,
          pin: v_4d33b2.pin!,
          source: "afterlife.persona-create",
        });
        const v_f28f4d =
          v_d548ed(v_b32680?.email) && !v_e69235.ok && (v_e69235.code === 401 || v_e69235.code === 403);
        if (v_f28f4d) {
          console.log(`[persona-create][TEST_BYPASS] PIN 오류 무시하고 생성 진행 — reason=${v_e69235.reason}`);
        } else if (!v_e69235.ok) {
          if (v_e69235.code === 401 || v_e69235.code === 403) {
            const v_13cd33 = /paymentPin not set/i.test(v_e69235.reason ?? "");
            throw new v_3ebe58(
              v_13cd33 ? "PAYMENT_PIN_REQUIRED" : "PAYMENT_PIN_INVALID",
              v_13cd33 ? "결제 비밀번호가 설정되어 있지 않아요." : "결제 비밀번호가 일치하지 않아요.",
              { reason: v_e69235.reason ?? null },
            );
          }
          if (v_e69235.code === 402) {
            throw new v_3ebe58("INSUFFICIENT_FUNDS", "XRUN 잔액이 부족해요.");
          }
          throw new v_3ebe58("UPSTREAM_FAILURE", v_e69235.reason ?? "xrun transfer error");
        }

        try {
          const { recordAfterlifePersonaPayment: v_0ebe1e } = await import("./giftCommission");
          const v_cb35cb = await v_0ebe1e(v_c9c489, {
            userId: v_43e90c,
            totalXrun: v_2ab8bf,
            companyWallet: v_72b02d,
          });
          if (v_cb35cb.recorded) {
            console.log(`[persona-create] settlement recorded — amount=${v_cb35cb.amount}`);
          } else {
            console.log(`[persona-create] settlement skip: ${v_cb35cb.reason}`);
          }
        } catch (v_49263d) {
          console.warn("[persona-create] settlement record failed:", (v_49263d as Error).message);
        }
      } else {
        console.warn("[DEV_BYPASS] persona payment skipped via bypass PIN, userId=", v_43e90c);
      }
    }
  }

  if (v_4d33b2.voice_preset_id) {
    const v_f653fc = await v_a1651b
      .prepare(`SELECT id FROM voice_presets WHERE id = ? AND is_active = 1`)
      .bind(v_4d33b2.voice_preset_id)
      .first<{ id: number }>();
    if (!v_f653fc) throw new v_3ebe58("VALIDATION_FAILED", "Invalid or inactive voice_preset_id.");
  }

  const v_8e49c9 = v_4d33b2.voice_preset_id ? "preset" : "text_only";

  let v_204408 = v_4d33b2.l1_profile;
  if (v_4d33b2.personaAnswers && Object.keys(v_4d33b2.personaAnswers).length) {
    const v_c3519b = await v_0b44ec(v_a1651b);
    const v_712fff = new Map(v_c3519b.map((v_ab6401) => [v_ab6401.key, v_ab6401]));
    const v_694b25 = v_204408 ?? { attrs: {}, notes: "" };
    const v_3555ae = { ...(v_694b25.attrs ?? {}) };
    const v_2be4f6 = { ...v_694b25, attrs: v_3555ae };
    for (const [v_b24339, v_3b402b] of Object.entries(v_4d33b2.personaAnswers)) {
      if (!v_3b402b) continue;
      const v_ab6401 = v_712fff.get(v_b24339);
      if (!v_ab6401) continue;
      if (v_ab6401.targetField && v_ab6401.targetField !== "attrs" && v_ab6401.targetField !== "__proto__") {
        v_2be4f6[v_ab6401.targetField] = v_3b402b;
      } else if (!v_ab6401.targetField) {
        v_3555ae[v_b24339] = v_3b402b;
      }
    }
    v_2be4f6.attrs = v_3555ae;
    v_204408 = v_2be4f6 as typeof v_204408;
  }

  const v_564b6a = v_8beace(v_204408, v_4d33b2.persona);

  const v_97404b = v_b36f96.isSystem ? 1 : 0;
  let v_81161e;
  try {
    v_81161e = await v_a1651b
      .prepare(
        `INSERT INTO clones
           (owner_id, name, username, description, clone_type, category, visibility,
            avatar_url, cover_image_url, voice_type, voice_preset_id,
            l1_profile, primary_editor_user_id, relation, pipeline, is_system)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, COALESCE(?, 'musetalk'), ?)
         RETURNING id, name, username, clone_type, visibility, created_at`,
      )
      .bind(
        v_43e90c,
        v_4d33b2.name,
        v_4d33b2.username,
        v_4d33b2.description ?? null,
        v_4d33b2.clone_type,
        v_4d33b2.category ?? null,
        v_4d33b2.visibility,
        v_4d33b2.avatar_url ?? null,
        v_4d33b2.cover_image_url ?? null,
        v_8e49c9,
        v_4d33b2.voice_preset_id ?? null,
        v_564b6a !== null ? JSON.stringify(v_564b6a) : null,
        v_43e90c,
        v_4d33b2.relation ?? null,
        v_4d33b2.pipeline ?? null,
        v_97404b,
      )
      .first();
  } catch (v_49263d) {
    const v_badeaf = (v_49263d as Error).message ?? "";
    if (/UNIQUE constraint failed: clones\.username/i.test(v_badeaf)) {
      throw new v_3ebe58("CONFLICT", "중복된 아이디입니다. 다른 아이디를 사용해주세요.");
    }
    throw v_49263d;
  }
  if (!v_81161e) throw new v_3ebe58("INTERNAL_ERROR", "페르소나 생성에 실패했어요.");

  const v_6e0fd3 = v_81161e.id;

  try {
    const v_3e6264 = [];
    for (const v_23805a of v_4d33b2.interests ?? []) {
      v_3e6264.push(
        v_a1651b
          .prepare(`INSERT INTO clone_interests (clone_id, interest) VALUES (?, ?)`)
          .bind(v_6e0fd3, v_23805a),
      );
    }
    v_3e6264.push(
      v_a1651b
        .prepare(
          `INSERT INTO clone_shares
             (clone_id, owner_id, target_user_id, role, status)
           VALUES (?, ?, ?, 'owner', 'accepted')`,
        )
        .bind(v_6e0fd3, v_43e90c, v_43e90c),
    );
    v_3e6264.push(
      v_a1651b
        .prepare(
          `INSERT INTO clone_stats (clone_id, followers_count, messages_count, gifts_count)
           VALUES (?, 0, 0, 0)
           ON CONFLICT(clone_id) DO NOTHING`,
        )
        .bind(v_6e0fd3),
    );
    const v_55a58f = v_564b6a?.attrs as Record<string, string> | undefined;
    if (v_55a58f) {
      for (const [v_b24339, v_3b402b] of Object.entries(v_55a58f)) {
        if (!v_3b402b) continue;
        v_3e6264.push(
          v_a1651b
            .prepare(
              `INSERT INTO persona_attributes (clone_id, level, key, value)
               VALUES (?, 'l1', ?, ?)`,
            )
            .bind(v_6e0fd3, v_b24339, v_3b402b),
        );
      }
    }
    await v_a1651b.batch(v_3e6264);
  } catch (v_49263d) {
    await v_a1651b.prepare(`DELETE FROM clones WHERE id = ?`).bind(v_6e0fd3).run();
    throw v_49263d;
  }

  if (
    v_4d33b2.visibility === "selected" &&
    Array.isArray(v_4d33b2.allowed_viewers) &&
    v_4d33b2.allowed_viewers.length > 0
  ) {
    const v_d03315 = [];
    const v_2ac16c = new Set<number>();
    for (const v_0c8987 of v_4d33b2.allowed_viewers) {
      if (v_0c8987 === v_43e90c) continue; 
      if (v_2ac16c.has(v_0c8987)) continue;
      v_2ac16c.add(v_0c8987);
      v_d03315.push(
        v_a1651b
          .prepare(`INSERT INTO clone_allowed_viewers (clone_id, user_id) VALUES (?, ?)`)
          .bind(v_6e0fd3, v_0c8987),
      );
    }
    if (v_d03315.length > 0) {
      try {
        await v_a1651b.batch(v_d03315);
      } catch (v_49263d) {

        console.warn(
          `[create-clone] allowed_viewers seed failed clone=${v_6e0fd3}: ${(v_49263d as Error).message}`,
        );
      }
    }
  }

  for (const [v_04211c, v_c8b83f] of [
    [v_4d33b2.idle_video_job_id, "idle_video_url"],
    [v_4d33b2.voice_clone_job_id, "voice_se_url"],
  ] as [string | undefined, string][]) {
    if (!v_04211c) continue;
    const v_d5ec97 = await v_4b949c(v_a1651b, v_04211c);
    if (!v_d5ec97 || v_d5ec97.user_id !== v_43e90c) continue;
    if (v_d5ec97.status === "done" && v_d5ec97.out_url) {
      await v_a1651b.prepare(`UPDATE clones SET ${v_c8b83f} = ? WHERE id = ?`)
        .bind(v_d5ec97.out_url, v_6e0fd3)
        .run();
      await v_f64843(v_a1651b, v_04211c, v_6e0fd3);
    } else {
      await v_f64843(v_a1651b, v_04211c, v_6e0fd3);
      const v_f7a7f7 = await v_4b949c(v_a1651b, v_04211c);
      if (v_f7a7f7?.status === "done" && v_f7a7f7.out_url) {
        await v_a1651b.prepare(`UPDATE clones SET ${v_c8b83f} = ? WHERE id = ?`)
          .bind(v_f7a7f7.out_url, v_6e0fd3)
          .run();
      }
    }
  }

  if (v_4d33b2.idle_video_job_id) {
    const v_7f3fda = await v_4b949c(v_a1651b, v_4d33b2.idle_video_job_id);
    if (v_7f3fda && v_7f3fda.user_id === v_43e90c) {
      let v_35d74b = null;
      if (v_4d33b2.voice_clone_job_id) {
        const v_710de1 = await v_4b949c(v_a1651b, v_4d33b2.voice_clone_job_id);
        if (v_710de1 && v_710de1.user_id === v_43e90c) {
          v_35d74b = `${v_f17108}/oth-path${v_710de1.src_file_id}`;
        }
      }

      await v_452950(v_a1651b, v_c9c489, {
        cloneId: v_6e0fd3,
        userId: v_43e90c,
        faceSrcFileId: v_7f3fda.src_file_id,
        voiceRawUrl: v_35d74b,
        origin: v_f17108,
        waitUntil: v_b40686,
      });

      if (v_35d74b) {
        await v_842ce7(v_a1651b, {
          cloneId: v_6e0fd3,
          userId: v_43e90c,
          faceSrcFileId: v_7f3fda.src_file_id,
          voiceRawUrl: v_35d74b,
          origin: v_f17108,
          orchestratorUrl: v_c9c489.ORCHESTRATOR_URL,
          orchSecret: v_c9c489.ORCH_SECRET,
          waitUntil: v_b40686,
        });
      }
    }
  }

  if (v_4d33b2.clone_type === "memlow") {
    const v_911033 = JSON.stringify({
      persona: v_4d33b2.memlow_profile ?? {},
      family: [],
      _meta: { layer: "L1", rev: 1 },
    });
    try {
      await Promise.all([
        v_9c8187(v_c9c489, v_6e0fd3, v_911033),
        v_55eb2a(v_c9c489, v_6e0fd3, "[]", 0),
      ]);
    } catch (v_49263d) {
      console.error(`[MEMORY_INIT_FAIL] clone_id=${v_6e0fd3} err=${(v_49263d as Error).message}`);
    }
  }

  if (v_b36f96.activityCtx) {
    await v_74defc(v_b36f96.activityCtx, {
      userId: v_43e90c,
      action: "clone.create",
      details: { cloneId: v_6e0fd3, cloneType: v_4d33b2.clone_type },
    });
  }

  if (v_4d33b2.visibility === "public" && v_4d33b2.clone_type !== "memlow") {
    try {
      const v_380fb2 = await v_a1651b
        .prepare(`SELECT name, email FROM users WHERE id = ?`)
        .bind(v_43e90c)
        .first<{ name: string | null; email: string | null }>();
      const v_6dd0ab =
        v_380fb2?.name || v_8cf86b(v_380fb2?.email) || "누군가";
      const v_823f08 = await v_a1651b
        .prepare(`SELECT follower_id FROM user_follows WHERE followee_id = ?`)
        .bind(v_43e90c)
        .all<{ follower_id: number }>();
      const v_110a8b = new Set<number>();
      for (const v_3ac7e7 of v_823f08.results ?? []) {
        if (v_3ac7e7.follower_id === v_43e90c) continue;
        if (v_110a8b.has(v_3ac7e7.follower_id)) continue;
        v_110a8b.add(v_3ac7e7.follower_id);
        await v_c226a5(v_c9c489, {
          userId: v_3ac7e7.follower_id,
          type: "followee_new_clone",
          title: "🌟 새 페르소나",
          body: `${v_6dd0ab} 님이 새 페르소나 '${v_4d33b2.name}' 을(를) 만들었어요`,
          templateKey: "followee.new_clone",
          vars: { actorName: v_6fcc82(v_380fb2?.name || v_380fb2?.email?.split("@")[0]), cloneName: String(v_4d33b2.name ?? "") },
          url: `afterlife://clone/${v_6e0fd3}`,
          data: { cloneId: v_6e0fd3, ownerId: v_43e90c },
          skipEmail: true,
        });
      }
    } catch (v_49263d) {
      console.warn("[clone.create] followee_new_clone notify failed:", v_49263d);
    }
  }

  if (v_c9c489.PREBUILD_SECRET && v_c9c489.PRETHIRD_PUBLIC_BASE && v_4d33b2.voice_clone_job_id) {
    const v_43fd42 = v_c9c489.PREBUILD_SECRET;
    const v_694b25 = v_c9c489.PRETHIRD_PUBLIC_BASE;
    const v_062ae9 = v_6e0fd3;
    const v_0c8987 = v_43e90c;
    const v_e85271 = v_4d33b2.voice_clone_job_id;
    v_b40686(
      (async () => {
        try {
          const v_fc9250 = await v_4b949c(v_a1651b, v_e85271);
          if (!v_fc9250 || v_fc9250.kind !== "voice_clone" || v_fc9250.user_id !== v_0c8987 || !v_fc9250.src_file_id) return;
          const v_35d74b = `${v_f17108}/oth-path${v_fc9250.src_file_id}`;
          await v_67dc73(fetch, { base: v_694b25, secret: v_43fd42, cloneId: String(v_062ae9), voiceRawUrl: v_35d74b });
        } catch (v_9e86fd) {
          console.warn("[prebuild] trigger skipped:", v_9e86fd);
        }
      })(),
    );
  }

  if (v_c9c489.PREBUILD_SECRET && v_c9c489.PRETHIRD_PUBLIC_BASE && v_4d33b2.idle_video_job_id) {
    const v_43fd42 = v_c9c489.PREBUILD_SECRET;
    const v_694b25 = v_c9c489.PRETHIRD_PUBLIC_BASE;
    const v_062ae9 = v_6e0fd3;
    const v_0c8987 = v_43e90c;
    const v_ecfd5e = v_4d33b2.idle_video_job_id;
    v_b40686(
      (async () => {
        try {
          const v_f9da55 = await v_4b949c(v_a1651b, v_ecfd5e);
          if (!v_f9da55 || v_f9da55.user_id !== v_0c8987 || !v_f9da55.src_file_id) return;
          await v_492f0a(fetch, { base: v_694b25, secret: v_43fd42, cloneId: String(v_062ae9), faceUrl: `${v_f17108}/oth-path${v_f9da55.src_file_id}` });
        } catch (v_9e86fd) {
          console.warn("[emo-bake] trigger skipped:", v_9e86fd);
        }
      })(),
    );
  }

  if (v_4d33b2.avatar_url) {
    if (v_4d33b2.face_center_y != null) {
      await v_a1651b
        .prepare("UPDATE clones SET face_center_y = ? WHERE id = ?")
        .bind(v_4d33b2.face_center_y, v_6e0fd3)
        .run();
    } else {
      v_b40686(v_97e705(v_c9c489, v_a1651b, v_6e0fd3, v_4d33b2.avatar_url));
    }
  }

  return {
    clone: {
      id: v_81161e.id,
      name: v_81161e.name,
      username: v_81161e.username,
      cloneType: v_81161e.clone_type,
      visibility: v_81161e.visibility,
      createdAt: v_81161e.created_at,
    },
    initial_memory: v_4d33b2.clone_type === "memlow"
      ? { ctx_key: `ctx:${v_6e0fd3}`, shared_key: `shared:${v_6e0fd3}` }
      : null,
  };
}

export async function v_452950(
  v_a1651b,
  env: v_273a0c,
  v_4317d1,
): Promise<{ jobId: string; callbackToken: string }> {
  const { cloneId: v_6e0fd3, userId: v_43e90c, faceSrcFileId: v_9b041b, voiceRawUrl: v_35d74b, origin: v_f17108, waitUntil: v_b40686 } = v_4317d1;
  const v_a12924 = crypto.randomUUID();
  const v_51615a = await v_041f8e(
    v_a1651b, v_a12924, v_43e90c, "persona_videos", v_9b041b,
  );
  await v_f64843(v_a1651b, v_a12924, v_6e0fd3);
  if (v_c9c489.ORCHESTRATOR_URL && v_c9c489.ORCH_SECRET) {
    const v_2d0601 = `${v_f17108}/oth-path${v_9b041b}`;
    v_b40686(
      fetch(`${v_c9c489.ORCHESTRATOR_URL}/oth-path`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${v_c9c489.ORCH_SECRET}`,
        },
        body: JSON.stringify({
          job_id: v_a12924,
          kind: "persona_videos",
          face_url: v_2d0601,
          clone_id: String(v_6e0fd3),
          ...(v_35d74b ? { voice_raw_url: v_35d74b } : {}),
          callback_token: v_51615a,
        }),
        signal: AbortSignal.timeout(8000),
      })
        .then((v_8f00b9) => v_5193f8(v_a1651b, v_a12924, v_8f00b9.ok ? "running" : "failed"))
        .catch(() => v_5193f8(v_a1651b, v_a12924, "failed")),
    );
  }
  return { jobId: v_a12924, callbackToken: v_51615a };
}
