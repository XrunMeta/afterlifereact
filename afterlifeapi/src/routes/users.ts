import { v_b7c41b } from "zmui";
import type { v_de0a25 } from "../lib/env";
import { v_6690d9 } from "../middleware/auth";
import { v_3ebe58 } from "../lib/errors";
import { v_8cf86b } from "../lib/utils";
import { v_5bb199 } from "../lib/penaltyGate";
import { v_4c95c2, v_1f4ea7 } from "../lib/validate";
import { v_137694, v_85de88, v_a8614b, v_8ea38c, v_b31343 } from "../lib/ale";
import { v_e44d97 } from "../lib/kekProvider";
import { v_74defc } from "../lib/logger";
import { v_344b9e } from "../lib/memoryStore";
import { v_c226a5 } from "../lib/notify";
import { v_6fcc82, v_e54513, v_5cb21e } from "../lib/notificationTemplates";
import { v_e0041f, v_cfdcb0 } from "../lib/similarity";
import {
  v_3326b4,
  v_3e801c,
  v_c0f252,
} from "../lib/xrun";
import { v_74c502 } from "../lib/cloneAccess";
import { v_3ca92e } from "../lib/deactivation";
import { v_991113 } from "../lib/conversationLeave";

export const v_de7ba7 = new v_b7c41b<v_de0a25>();

v_de7ba7.get("/health", (v_3f4e2e) => v_3f4e2e.json({ ok: true, module: "users" }));

interface UserRow {
  id: number;
  name: string | null;
  email: string;
  avatar_url: string | null;
  credits: number;
  funnel_stage: string;
  phone: string | null;
  gender: string | null;
  age: number | null;
  age_enc: string | null;

  birth_date_enc: string | null;
  created_at: string;
  country: string | null;
  mobile_code: number | null;
  region: string | null;
  xrun_member_id: number | null;
  xrun_guid: string | null;
  xrun_wallet: string | null;
  xrun_linked_at: string | null;

  sso_consent_version: string | null;
}

export const v_31fb59 = "2026-10-16-v1";

async function v_3fb498(c: Parameters<typeof v_6690d9>[0]): Promise<never> {
  throw new Error("unused");
}
void v_3fb498;

v_de7ba7.get("/search", v_6690d9, async (v_3f4e2e) => {
  const v_b32680 = v_3f4e2e.get("userId")!;
  const v_ab6401 = (v_3f4e2e.req.query("q") ?? "").trim();
  if (v_ab6401.length < 2) {
    return v_3f4e2e.json({ items: [] });
  }

  const v_75fbef = (
    await v_3f4e2e.env.DB
      .prepare(
        `SELECT id, name, email, avatar_url AS avatarUrl
           FROM users
          WHERE deleted_at IS NULL
            AND deactivated_at IS NULL
            AND deletion_state = 'active'
            AND id != ?
            AND id NOT IN (SELECT blocked_id FROM user_blocks WHERE blocker_id = ?)
          ORDER BY id DESC
          LIMIT 500`,
      )
      .bind(v_b32680, v_b32680)
      .all<{ id: number; name: string | null; email: string; avatarUrl: string | null }>()
  ).results;
  const v_28f669 = (v_e0c7e8) => v_e0c7e8.split("@")[0] ?? v_e0c7e8;
  const v_4622b9 = v_75fbef
    .map((v_ceb55a) => ({
      u: v_ceb55a,
      score: Math.max(
        v_e0041f(v_ab6401, v_ceb55a.name),
        v_e0041f(v_ab6401, v_ceb55a.email),
        v_e0041f(v_ab6401, v_28f669(v_ceb55a.email)),
      ),
    }))
    .filter((v_62c214) => v_62c214.score >= v_cfdcb0)
    .sort((v_779914, v_148ff6) => v_148ff6.score - v_779914.score || v_148ff6.u.id - v_779914.u.id)
    .slice(0, 20)

    .map((v_62c214) => ({ ...v_62c214.u, email: v_62c214.u.email.toLowerCase() === v_ab6401.toLowerCase() ? v_62c214.u.email : v_8cf86b(v_62c214.u.email) }));
  return v_3f4e2e.json({ items: v_4622b9 });
});

v_de7ba7.get("/me", v_6690d9, async (v_3f4e2e) => {
  const v_43e90c = v_3f4e2e.get("userId")!;
  const v_a1651b = v_3f4e2e.env.DB;
  const v_3ac7e7 = await v_a1651b
    .prepare(
      `SELECT id, name, email, avatar_url, credits, funnel_stage, phone, gender, age, age_enc, birth_date_enc, created_at,
              country, mobile_code, region,
              xrun_member_id, xrun_guid, xrun_wallet, xrun_linked_at,
              sso_consent_version
         FROM users WHERE id = ? AND deleted_at IS NULL`,
    )
    .bind(v_43e90c)
    .first<UserRow>();
  if (!v_3ac7e7) throw new v_3ebe58("NOT_FOUND", "User not found.");

  const v_774c91 = await v_a1651b
    .prepare(`SELECT interest FROM user_interests WHERE user_id = ? ORDER BY id`)
    .bind(v_43e90c)
    .all<{ interest: string }>();

  const v_62676b = await v_a1651b
    .prepare(
      `SELECT
         (SELECT COUNT(*) FROM user_follows uf
            JOIN users u ON u.id = uf.follower_id
           WHERE uf.followee_id = ?
             AND u.deletion_state = 'active'
             AND u.deleted_at IS NULL) AS followersCount,
         (SELECT COUNT(*) FROM user_follows uf
            JOIN users u ON u.id = uf.followee_id
           WHERE uf.follower_id = ?
             AND u.deletion_state = 'active'
             AND u.deleted_at IS NULL) AS followingCount`,
    )
    .bind(v_43e90c, v_43e90c)
    .first<{ followersCount: number; followingCount: number }>();

  const v_d205b7 = v_a8614b(v_3f4e2e.env.ALE_KEK);

  let v3Provider: Awaited<ReturnType<typeof v_e44d97>> | undefined;
  try {
    v_67b8fb = await v_e44d97(v_3f4e2e);
  } catch (v_49263d) {
    console.error(
      `[KEK_V3_UNAVAILABLE] reqId=${v_3f4e2e.get("requestId")} err=${(v_49263d as Error).message}`,
    );
    v_67b8fb = undefined;
  }

  let v_d74a81 = null;
  if (v_3ac7e7.phone) {
    try {
      v_d74a81 = await v_137694(v_3ac7e7.phone, {
        db: v_3f4e2e.env.DB,
        hkdfContext: "user.phone",
        legacyProvider: v_d205b7,
        v3Provider: v_67b8fb,
        actor: { type: "user", id: v_43e90c },
        auditSecret: v_3f4e2e.env.AUDIT_SECRET,
        lazyMigrateEnabled: v_3f4e2e.env.LAZY_V2_MIGRATE_ENABLED === "1",
        hint: { key: "users.phone", resourceId: v_43e90c },
      });
    } catch (v_49263d) {
      v_d74a81 = null;
      console.error(
        `[ALE_DECRYPT_FAIL] user_id=${v_43e90c} context=user.phone reqId=${v_3f4e2e.get("requestId")} err=${(v_49263d as Error).message}`,
      );
    }
  }

  let v_2694bd = v_3ac7e7.age;
  if (v_3ac7e7.age_enc) {
    try {
      const v_eef514 = await v_137694(v_3ac7e7.age_enc, {
        db: v_3f4e2e.env.DB,
        hkdfContext: "user.age",
        legacyProvider: v_d205b7,
        v3Provider: v_67b8fb,
        actor: { type: "user", id: v_43e90c },
        auditSecret: v_3f4e2e.env.AUDIT_SECRET,
        lazyMigrateEnabled: v_3f4e2e.env.LAZY_V2_MIGRATE_ENABLED === "1",
        hint: { key: "users.age_enc", resourceId: v_43e90c },
      });
      const v_f4e98d = Number(v_eef514);
      v_2694bd = Number.isFinite(v_f4e98d) ? v_f4e98d : null;
    } catch (v_49263d) {
      console.error(
        `[ALE_DECRYPT_FAIL] user_id=${v_43e90c} context=user.age reqId=${v_3f4e2e.get("requestId")} err=${(v_49263d as Error).message}`,
      );
    }
  }

  let v_598ded = null;
  if (v_3ac7e7.birth_date_enc) {
    try {
      const v_eef514 = await v_137694(v_3ac7e7.birth_date_enc, {
        db: v_3f4e2e.env.DB,
        hkdfContext: "user.birth_date",
        legacyProvider: v_d205b7,
        v3Provider: v_67b8fb,
        actor: { type: "user", id: v_43e90c },
        auditSecret: v_3f4e2e.env.AUDIT_SECRET,
        lazyMigrateEnabled: v_3f4e2e.env.LAZY_V2_MIGRATE_ENABLED === "1",
        hint: { key: "users.birth_date_enc", resourceId: v_43e90c },
      });
      v_598ded = /^\d{4}-\d{2}-\d{2}$/.test(v_eef514) ? v_eef514 : null;
    } catch (v_49263d) {
      console.error(
        `[ALE_DECRYPT_FAIL] user_id=${v_43e90c} context=user.birth_date reqId=${v_3f4e2e.get("requestId")} err=${(v_49263d as Error).message}`,
      );
    }
  }

  return v_3f4e2e.json({
    user: {
      id: v_3ac7e7.id,
      name: v_3ac7e7.name,
      email: v_3ac7e7.email,
      avatarUrl: v_3ac7e7.avatar_url,
      credits: v_3ac7e7.credits,
      funnelStage: v_3ac7e7.funnel_stage,
      phone: v_d74a81,
      gender: v_3ac7e7.gender,
      age: v_2694bd,
      createdAt: v_3ac7e7.created_at,
      country: v_3ac7e7.country ?? null,
      mobileCode: v_3ac7e7.mobile_code ?? null,
      region: v_3ac7e7.region ?? null,
      xrunMemberId: v_3ac7e7.xrun_member_id,
      xrunGuid: v_3ac7e7.xrun_guid,
      xrunWallet: v_3ac7e7.xrun_wallet,
      xrunLinkedAt: v_3ac7e7.xrun_linked_at,
      followersCount: v_62676b?.followersCount ?? 0,
      followingCount: v_62676b?.followingCount ?? 0,

      ssoConsentVersion: v_3ac7e7.sso_consent_version,
      needsSsoReconsent: v_3ac7e7.sso_consent_version !== v_31fb59,

      needsBirthDate: !v_3ac7e7.birth_date_enc,

      birthDate: v_598ded,
    },
    interests: (v_774c91.results ?? []).map((v_cb35cb) => v_cb35cb.interest),
  });
});

v_de7ba7.post("/me/sso-reconsent", v_6690d9, async (v_3f4e2e) => {
  const v_43e90c = v_3f4e2e.get("userId")!;

  const v_4d33b2 = (await v_3f4e2e.req.json().catch(() => ({}))) as { marketingConsent?: unknown };
  const v_18d480 =
    typeof v_4d33b2.marketingConsent === "boolean" ? (v_4d33b2.marketingConsent ? 1 : 0) : null;
  await v_3f4e2e.env.DB
    .prepare(
      `UPDATE users SET sso_consent_version = ?, sso_consent_at = CURRENT_TIMESTAMP,
              marketing_consent = COALESCE(?, marketing_consent)
       WHERE id = ?`,
    )
    .bind(v_31fb59, v_18d480, v_43e90c)
    .run();

  if (v_18d480 !== null) {
    await v_3f4e2e.env.DB
      .prepare(
        `INSERT INTO user_consent_log (user_id, consent_type, state, terms_version, channel, changed_at)
         VALUES (?, 'marketing', ?, ?, 'sso_reconsent', ?)`,
      )
      .bind(v_43e90c, v_18d480 === 1 ? "granted" : "revoked", v_31fb59, Date.now())
      .run();
  }
  const v_38066f = await v_3f4e2e.env.DB
    .prepare(`SELECT xrun_member_id FROM users WHERE id = ?`)
    .bind(v_43e90c)
    .first<{ xrun_member_id: number | null }>();
  if (v_38066f?.xrun_member_id) {

    v_3f4e2e.executionCtx.waitUntil(
      v_3326b4(v_3f4e2e.env, v_38066f.xrun_member_id, { service: true, location: true, privacy: true })
        .then((v_cb35cb) => { if (!v_cb35cb.ok) console.warn(`[sso-reconsent] syncTermsToXrun failed: ${v_cb35cb.reason}`); }),
    );
  }
  return v_3f4e2e.json({ ok: true, version: v_31fb59 });
});

const v_3c8aa2 = v_1f4ea7.object({
  birthDate: v_1f4ea7.string().regex(/^\d{4}-\d{2}-\d{2}$/, "birthDate must be YYYY-MM-DD"),
});

function v_213f8c(v_598ded): number {

  const v_35f85c = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v_598ded);
  if (!v_35f85c) throw new v_3ebe58("VALIDATION_FAILED", "Invalid birthDate format.");
  const v_64877a = Number(v_35f85c[1]);
  const v_c307e0 = Number(v_35f85c[2]);
  const v_d5dda0 = Number(v_35f85c[3]);
  if (v_c307e0 < 1 || v_c307e0 > 12 || v_d5dda0 < 1 || v_d5dda0 > 31) {
    throw new v_3ebe58("VALIDATION_FAILED", "Invalid birthDate.");
  }
  const v_f52139 = new Date(Date.UTC(v_64877a, v_c307e0 - 1, v_d5dda0));
  if (v_f52139.getUTCFullYear() !== v_64877a || v_f52139.getUTCMonth() !== v_c307e0 - 1 || v_f52139.getUTCDate() !== v_d5dda0) {
    throw new v_3ebe58("VALIDATION_FAILED", "Invalid birthDate.");
  }
  const v_5c2f9f = new Date();
  let v_2694bd = v_5c2f9f.getUTCFullYear() - v_64877a;
  const v_3bafb7 = v_5c2f9f.getUTCMonth() + 1;
  const v_f0b456 = v_5c2f9f.getUTCDate();
  if (v_3bafb7 < v_c307e0 || (v_3bafb7 === v_c307e0 && v_f0b456 < v_d5dda0)) v_2694bd -= 1;
  if (v_2694bd < 0 || v_2694bd > 150) throw new v_3ebe58("VALIDATION_FAILED", "Invalid birthDate.");
  return v_2694bd;
}

const v_9ecdb4 = 14;
const v_88e857 = 7;

v_de7ba7.post("/me/birth-date", v_6690d9, async (v_3f4e2e) => {
  const v_43e90c = v_3f4e2e.get("userId")!;
  const v_a1651b = v_3f4e2e.env.DB;
  const v_4d33b2 = await v_4c95c2(v_3f4e2e, v_3c8aa2);

  const v_3ac7e7 = await v_a1651b
    .prepare(`SELECT birth_date_enc, deletion_state FROM users WHERE id = ?`)
    .bind(v_43e90c)
    .first<{ birth_date_enc: string | null; deletion_state: string }>();
  if (!v_3ac7e7) throw new v_3ebe58("NOT_FOUND", "User not found.");
  if (v_3ac7e7.birth_date_enc) {
    throw new v_3ebe58("CONFLICT", "birthDate already set.");
  }
  if (v_3ac7e7.deletion_state !== "active") {
    throw new v_3ebe58("ACCOUNT_DELETED", "Account is not active.");
  }

  const v_2694bd = v_213f8c(v_4d33b2.birthDate);

  if (v_2694bd < v_9ecdb4) {
    const v_f0538b = Date.now() + v_88e857 * 24 * 60 * 60 * 1000;
    const v_a1c4ea = new Date(v_f0538b).toISOString().replace("T", " ").slice(0, 19);

    const v_dac30a = v_a8614b(v_3f4e2e.env.ALE_KEK);
    const v_63b1db = v_85de88(v_4d33b2.birthDate, v_dac30a, "user.birth_date");
    const v_1f5d19 = v_85de88(String(v_2694bd), v_dac30a, "user.age");
    await v_a1651b
      .prepare(
        `UPDATE users
            SET birth_date_enc = ?, age_enc = ?,
                deletion_state = 'soft_deleted',
                soft_deleted_at = CURRENT_TIMESTAMP,
                banned_until = ?,
                updated_at = CURRENT_TIMESTAMP
          WHERE id = ?`,
      )
      .bind(v_63b1db, v_1f5d19, v_a1c4ea, v_43e90c)
      .run();
    await v_74defc(v_3f4e2e, {
      userId: v_43e90c,
      action: "auth.under_age_lock",
      details: { age: v_2694bd, lockDays: v_88e857 },
    });
    throw new v_3ebe58("UNDER_AGE", "만 14세 미만은 이용할 수 없어 계정이 7일간 잠겼습니다.", {
      lockDays: v_88e857,
    });
  }

  const v_dac30a = v_a8614b(v_3f4e2e.env.ALE_KEK);
  const v_63b1db = v_85de88(v_4d33b2.birthDate, v_dac30a, "user.birth_date");
  const v_1f5d19 = v_85de88(String(v_2694bd), v_dac30a, "user.age");
  await v_a1651b
    .prepare(
      `UPDATE users SET birth_date_enc = ?, age_enc = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
    )
    .bind(v_63b1db, v_1f5d19, v_43e90c)
    .run();

  const v_38066f = await v_a1651b
    .prepare(`SELECT xrun_member_id, email FROM users WHERE id = ?`)
    .bind(v_43e90c)
    .first<{ xrun_member_id: number | null; email: string }>();
  if (v_38066f?.xrun_member_id && v_38066f.email) {
    v_3f4e2e.executionCtx.waitUntil(
      v_c0f252(v_3f4e2e.env, v_38066f.email, { age: v_2694bd })
        .then((v_cb35cb) => { if (!v_cb35cb.ok) console.warn(`[birth-date] xrun ages sync failed: ${v_cb35cb.reason}`); }),
    );
  }

  await v_74defc(v_3f4e2e, { userId: v_43e90c, action: "auth.birth_date_set", details: { age: v_2694bd } });
  return v_3f4e2e.json({ ok: true, age: v_2694bd });
});

v_de7ba7.put("/me/birth-date", v_6690d9, async (v_3f4e2e) => {
  const v_43e90c = v_3f4e2e.get("userId")!;
  const v_a1651b = v_3f4e2e.env.DB;
  const v_4d33b2 = await v_4c95c2(v_3f4e2e, v_3c8aa2);

  const v_3ac7e7 = await v_a1651b
    .prepare(`SELECT deletion_state FROM users WHERE id = ?`)
    .bind(v_43e90c)
    .first<{ deletion_state: string }>();
  if (!v_3ac7e7) throw new v_3ebe58("NOT_FOUND", "User not found.");
  if (v_3ac7e7.deletion_state !== "active") {
    throw new v_3ebe58("ACCOUNT_DELETED", "Account is not active.");
  }

  const v_2694bd = v_213f8c(v_4d33b2.birthDate);

  if (v_2694bd < v_9ecdb4) {

    await v_74defc(v_3f4e2e, {
      userId: v_43e90c,
      action: "auth.birth_date_update_rejected",
      details: { age: v_2694bd, reason: "under_age" },
    });
    throw new v_3ebe58("UNDER_AGE", "만 14세 미만은 저장할 수 없습니다.");
  }

  const v_dac30a = v_a8614b(v_3f4e2e.env.ALE_KEK);
  const v_63b1db = v_85de88(v_4d33b2.birthDate, v_dac30a, "user.birth_date");
  const v_1f5d19 = v_85de88(String(v_2694bd), v_dac30a, "user.age");
  await v_a1651b
    .prepare(
      `UPDATE users SET birth_date_enc = ?, age_enc = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
    )
    .bind(v_63b1db, v_1f5d19, v_43e90c)
    .run();

  const v_38066f = await v_a1651b
    .prepare(`SELECT xrun_member_id, email FROM users WHERE id = ?`)
    .bind(v_43e90c)
    .first<{ xrun_member_id: number | null; email: string }>();
  if (v_38066f?.xrun_member_id && v_38066f.email) {
    v_3f4e2e.executionCtx.waitUntil(
      v_c0f252(v_3f4e2e.env, v_38066f.email, { age: v_2694bd })
        .then((v_cb35cb) => { if (!v_cb35cb.ok) console.warn(`[birth-date PUT] xrun ages sync failed: ${v_cb35cb.reason}`); }),
    );
  }

  await v_74defc(v_3f4e2e, { userId: v_43e90c, action: "auth.birth_date_update", details: { age: v_2694bd } });
  return v_3f4e2e.json({ ok: true, age: v_2694bd, birthDate: v_4d33b2.birthDate });
});

type NotificationPrefsBody = {
  newFollower?: boolean;
  followingActivity?: boolean;
  reactions?: boolean;
  intimacy?: boolean;
  moderation?: boolean;
  messages?: boolean;
  promotions?: boolean;
};

async function v_7169c4(v_a1651b, v_43e90c) {
  const v_3ac7e7 = await v_a1651b
    .prepare(
      `SELECT u.marketing_consent AS promotions,
              p.new_follower AS newFollower, p.following_activity AS followingActivity, p.reactions AS reactions,
              p.intimacy AS intimacy, p.moderation AS moderation, p.messages AS messages
         FROM users u LEFT JOIN user_notification_prefs p ON p.user_id = u.id
        WHERE u.id = ?`,
    )
    .bind(v_43e90c)
    .first<{
      promotions: number | null;
      newFollower: number | null;
      followingActivity: number | null;
      reactions: number | null;
      intimacy: number | null;
      moderation: number | null;
      messages: number | null;
    }>();
  return {
    newFollower: v_3ac7e7?.newFollower !== 0,
    followingActivity: v_3ac7e7?.followingActivity !== 0,
    reactions: v_3ac7e7?.reactions !== 0,
    intimacy: v_3ac7e7?.intimacy !== 0,
    moderation: v_3ac7e7?.moderation !== 0,
    messages: v_3ac7e7?.messages !== 0,
    promotions: v_3ac7e7?.promotions === 1,
  };
}

v_de7ba7.put("/me/locale", v_6690d9, async (v_3f4e2e) => {
  const v_43e90c = v_3f4e2e.get("userId")!;
  const v_4d33b2 = (await v_3f4e2e.req.json().catch(() => ({}))) as { locale?: unknown };
  const v_6f298b = v_e54513(v_4d33b2.locale);
  if (!v_6f298b) {
    throw new v_3ebe58("VALIDATION_FAILED", `locale must be one of: ${v_5cb21e.join(", ")}`);
  }
  await v_3f4e2e.env.DB.prepare(`UPDATE users SET locale = ? WHERE id = ?`).bind(v_6f298b, v_43e90c).run();
  return v_3f4e2e.json({ ok: true, locale: v_6f298b });
});

v_de7ba7.get("/me/notification-prefs", v_6690d9, async (v_3f4e2e) => {
  const v_43e90c = v_3f4e2e.get("userId")!;
  return v_3f4e2e.json(await v_7169c4(v_3f4e2e.env.DB, v_43e90c));
});

v_de7ba7.put("/me/notification-prefs", v_6690d9, async (v_3f4e2e) => {
  const v_43e90c = v_3f4e2e.get("userId")!;
  const v_4d33b2 = (await v_3f4e2e.req.json().catch(() => ({}))) as NotificationPrefsBody;
  const v_c3bc75 = await v_7169c4(v_3f4e2e.env.DB, v_43e90c);
  const v_ff792b = (v_81e2ef, v_0debf4) => (typeof v_81e2ef === "boolean" ? v_81e2ef : v_0debf4);
  const v_a448ad = {
    newFollower: v_ff792b(v_4d33b2.newFollower, v_c3bc75.newFollower),
    followingActivity: v_ff792b(v_4d33b2.followingActivity, v_c3bc75.followingActivity),
    reactions: v_ff792b(v_4d33b2.reactions, v_c3bc75.reactions),
    intimacy: v_ff792b(v_4d33b2.intimacy, v_c3bc75.intimacy),
    moderation: v_ff792b(v_4d33b2.moderation, v_c3bc75.moderation),
    messages: v_ff792b(v_4d33b2.messages, v_c3bc75.messages),
  };
  const v_148ff6 = (v_81e2ef) => (v_81e2ef ? 1 : 0);
  await v_3f4e2e.env.DB
    .prepare(
      `INSERT INTO user_notification_prefs
         (user_id, new_follower, following_activity, reactions, intimacy, moderation, messages, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         new_follower = excluded.new_follower,
         following_activity = excluded.following_activity,
         reactions = excluded.reactions,
         intimacy = excluded.intimacy,
         moderation = excluded.moderation,
         messages = excluded.messages,
         updated_at = excluded.updated_at`,
    )
    .bind(
      v_43e90c,
      v_148ff6(v_a448ad.newFollower),
      v_148ff6(v_a448ad.followingActivity),
      v_148ff6(v_a448ad.reactions),
      v_148ff6(v_a448ad.intimacy),
      v_148ff6(v_a448ad.moderation),
      v_148ff6(v_a448ad.messages),
      Date.now(),
    )
    .run();

  if (typeof v_4d33b2.promotions === "boolean" && v_4d33b2.promotions !== v_c3bc75.promotions) {
    await v_3f4e2e.env.DB.batch([
      v_3f4e2e.env.DB.prepare(`UPDATE users SET marketing_consent = ? WHERE id = ?`)
        .bind(v_4d33b2.promotions ? 1 : 0, v_43e90c),
      v_3f4e2e.env.DB.prepare(
        `INSERT INTO user_consent_log (user_id, consent_type, state, terms_version, channel, changed_at)
         VALUES (?, 'marketing', ?, NULL, 'notification_settings', ?)`,
      ).bind(v_43e90c, v_4d33b2.promotions ? "granted" : "revoked", Date.now()),
    ]);
  }
  return v_3f4e2e.json(await v_7169c4(v_3f4e2e.env.DB, v_43e90c));
});

v_de7ba7.get("/me/xrun-profile", v_6690d9, async (v_3f4e2e) => {
  const v_43e90c = v_3f4e2e.get("userId")!;
  console.log(`[xrun-profile] user=${v_43e90c} ua=${v_3f4e2e.req.header("user-agent")?.slice(0, 120) ?? "?"}`);
  const v_38066f = await v_3f4e2e.env.DB
    .prepare(`SELECT xrun_member_id, email FROM users WHERE id = ? AND deleted_at IS NULL`)
    .bind(v_43e90c)
    .first<{ xrun_member_id: number | null; email: string }>();
  if (!v_38066f) {
    console.warn(`[xrun-profile] user=${v_43e90c} NOT_FOUND (deleted_at IS NULL filter)`);
    throw new v_3ebe58("NOT_FOUND", "User not found.");
  }
  if (!v_38066f.xrun_member_id) {
    console.warn(`[xrun-profile] user=${v_43e90c} XRUN_NOT_LINKED email=${v_38066f.email}`);
    throw new v_3ebe58("XRUN_NOT_LINKED", "xrun 계정이 연결되어 있지 않아요.");
  }
  const v_43c42e = await v_3e801c(v_3f4e2e.env, v_38066f.xrun_member_id);
  if (!v_43c42e.ok) {
    console.warn(`[xrun-profile] user=${v_43e90c} member=${v_38066f.xrun_member_id} FAILED reason=${v_43c42e.reason}`);
    throw new v_3ebe58(
      v_43c42e.missing ? "XRUN_MEMBER_MISSING" : "XRUN_PROFILE_FAILED",
      "xrun 프로필을 불러오지 못했어요.",
      { reason: v_43c42e.reason },
    );
  }
  console.log(
    `[xrun-profile] user=${v_43e90c} member=${v_38066f.xrun_member_id} OK firstname=${v_43c42e.profile.firstname} gender=${v_43c42e.profile.gender} ages=${v_43c42e.profile.ages} country=${v_43c42e.profile.country} region=${v_43c42e.profile.region}`,
  );

  v_3f4e2e.header("Cache-Control", "no-store, private");
  return v_3f4e2e.json({ profile: v_43c42e.profile });
});

const v_33a534 = v_1f4ea7.object({
  firstname: v_1f4ea7.string().min(1).max(80).nullable().optional(),
  mobile: v_1f4ea7.string().min(1).max(40).nullable().optional(),
  mobilecode: v_1f4ea7.string().min(1).max(10).nullable().optional(),
  gender: v_1f4ea7.number().int().nullable().optional(),

  age: v_1f4ea7.number().int().min(0).max(9999).nullable().optional(),
  countrycode: v_1f4ea7.string().min(2).max(8).nullable().optional(),
  country: v_1f4ea7.number().int().nullable().optional(),
  region: v_1f4ea7.number().int().nullable().optional(),
});

v_de7ba7.patch("/me/xrun-profile", v_6690d9, async (v_3f4e2e) => {
  const v_43e90c = v_3f4e2e.get("userId")!;
  const v_4d33b2 = await v_4c95c2(v_3f4e2e, v_33a534);
  const v_38066f = await v_3f4e2e.env.DB
    .prepare(`SELECT xrun_member_id, email FROM users WHERE id = ? AND deleted_at IS NULL`)
    .bind(v_43e90c)
    .first<{ xrun_member_id: number | null; email: string }>();
  if (!v_38066f) throw new v_3ebe58("NOT_FOUND", "User not found.");
  if (!v_38066f.xrun_member_id) {
    throw new v_3ebe58("XRUN_NOT_LINKED", "xrun 계정이 연결되어 있지 않아요.");
  }
  const v_43c42e = await v_c0f252(v_3f4e2e.env, v_38066f.email, v_4d33b2);
  if (!v_43c42e.ok) {
    throw new v_3ebe58("XRUN_UPDATE_FAILED", "xrun 프로필 저장에 실패했어요.", {
      reason: v_43c42e.reason,
    });
  }

  const v_6ccf9e = v_4d33b2.firstname?.trim();
  if (v_6ccf9e) {
    await v_3f4e2e.env.DB
      .prepare(`UPDATE users SET name = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`)
      .bind(v_6ccf9e, v_43e90c)
      .run();
  }

  const v_1300ee = await v_3e801c(v_3f4e2e.env, v_38066f.xrun_member_id);
  return v_3f4e2e.json({
    ok: true,
    updated: v_43c42e.updated,
    profile: v_1300ee.ok ? v_1300ee.profile : null,
  });
});

const v_90be18 = v_1f4ea7.object({
  name: v_1f4ea7.string().min(1).max(80).optional(),
  avatarUrl: v_1f4ea7.url().max(500).nullable().optional(),
  phone: v_1f4ea7.string().min(4).max(40).nullable().optional(),

  gender: v_1f4ea7.enum(["male", "female"]).nullable().optional(),
  age: v_1f4ea7.number().int().min(13).max(120).nullable().optional(),

  country: v_1f4ea7.string().min(2).max(8).nullable().optional(),
  mobileCode: v_1f4ea7.number().int().min(1).max(9999).nullable().optional(),
  region: v_1f4ea7.string().min(1).max(40).nullable().optional(),
});

v_de7ba7.patch("/me", v_6690d9, async (v_3f4e2e) => {
  const v_43e90c = v_3f4e2e.get("userId")!;
  const v_4d33b2 = await v_4c95c2(v_3f4e2e, v_90be18);

  const v_97eacf = [];
  const v_925171 = [];
  const v_f73a2d = [];

  if (v_4d33b2.name !== undefined) {
    v_97eacf.push("name = ?");
    v_925171.push(v_4d33b2.name);
    v_f73a2d.push("name");
  }
  if (v_4d33b2.avatarUrl !== undefined) {
    v_97eacf.push("avatar_url = ?");
    v_925171.push(v_4d33b2.avatarUrl);
    v_f73a2d.push("avatarUrl");
  }
  if (v_4d33b2.phone !== undefined) {
    v_97eacf.push("phone = ?");
    v_925171.push(
      v_4d33b2.phone ? v_85de88(v_4d33b2.phone, v_a8614b(v_3f4e2e.env.ALE_KEK), "user.phone") : null,
    );
    v_f73a2d.push("phone");
  }
  if (v_4d33b2.gender !== undefined) {
    v_97eacf.push("gender = ?");
    v_925171.push(v_4d33b2.gender);
    v_f73a2d.push("gender");
  }
  if (v_4d33b2.age !== undefined) {
    v_97eacf.push("age_enc = ?, age = ?");
    v_925171.push(
      v_4d33b2.age !== null
        ? v_85de88(String(v_4d33b2.age), v_a8614b(v_3f4e2e.env.ALE_KEK), "user.age")
        : null,
      null, 
    );
    v_f73a2d.push("age");
  }
  if (v_4d33b2.country !== undefined) {
    v_97eacf.push("country = ?");
    v_925171.push(v_4d33b2.country);
    v_f73a2d.push("country");
  }
  if (v_4d33b2.mobileCode !== undefined) {
    v_97eacf.push("mobile_code = ?");
    v_925171.push(v_4d33b2.mobileCode);
    v_f73a2d.push("mobileCode");
  }
  if (v_4d33b2.region !== undefined) {
    v_97eacf.push("region = ?");
    v_925171.push(v_4d33b2.region);
    v_f73a2d.push("region");
  }

  if (v_97eacf.length === 0) return v_3f4e2e.json({ ok: true, updatedFields: [] });

  v_97eacf.push("updated_at = CURRENT_TIMESTAMP");
  v_925171.push(v_43e90c);

  await v_3f4e2e.env.DB
    .prepare(`UPDATE users SET ${v_97eacf.join(", ")} WHERE id = ?`)
    .bind(...v_925171)
    .run();

  await v_74defc(v_3f4e2e, { userId: v_43e90c, action: "user.patch_me", details: { fields: v_f73a2d } });
  return v_3f4e2e.json({ ok: true, updatedFields: v_f73a2d });
});

v_de7ba7.post("/me/interests", v_6690d9, async (v_3f4e2e) => {
  const v_43e90c = v_3f4e2e.get("userId")!;
  const v_aa4de6 = v_1f4ea7.object({
    add: v_1f4ea7.array(v_1f4ea7.string().min(1).max(40)).max(20).optional(),
    remove: v_1f4ea7.array(v_1f4ea7.string().min(1).max(40)).max(20).optional(),
  });
  const v_4d33b2 = await v_4c95c2(v_3f4e2e, v_aa4de6);
  const v_a1651b = v_3f4e2e.env.DB;

  const v_3e6264 = [];
  for (const v_23805a of v_4d33b2.add ?? []) {
    v_3e6264.push(
      v_a1651b.prepare(`INSERT OR IGNORE INTO user_interests (user_id, interest) VALUES (?, ?)`).bind(v_43e90c, v_23805a),
    );
  }
  for (const v_23805a of v_4d33b2.remove ?? []) {
    v_3e6264.push(
      v_a1651b.prepare(`DELETE FROM user_interests WHERE user_id = ? AND interest = ?`).bind(v_43e90c, v_23805a),
    );
  }
  if (v_3e6264.length) await v_a1651b.batch(v_3e6264);
  return v_3f4e2e.json({ ok: true });
});

v_de7ba7.get("/me/devices", v_6690d9, async (v_3f4e2e) => {
  const v_43e90c = v_3f4e2e.get("userId")!;
  const v_18b8bf = await v_3f4e2e.env.DB
    .prepare(
      `SELECT id, device_id AS deviceId, platform, last_active_at AS lastActiveAt, is_active AS isActive
         FROM user_devices WHERE user_id = ? ORDER BY last_active_at DESC`,
    )
    .bind(v_43e90c)
    .all();
  return v_3f4e2e.json({ devices: v_18b8bf.results ?? [] });
});

v_de7ba7.get("/me/invites", v_6690d9, async (v_3f4e2e) => {
  const v_43e90c = v_3f4e2e.get("userId")!;
  const v_18b8bf = await v_3f4e2e.env.DB
    .prepare(
      `SELECT
          i.id, i.invite_email AS inviteEmail, i.relation, i.grant_owner AS grantOwner,
          i.expires_at AS expiresAt, i.used_at AS usedAt, i.cancelled_at AS cancelledAt,
          i.created_at AS createdAt,
          c.id AS cloneId, c.name AS cloneName, c.username AS cloneUsername,
          c.avatar_url AS cloneAvatarUrl, c.clone_type AS cloneType
         FROM invite_tokens i
         JOIN clones c ON c.id = i.clone_id
        WHERE i.owner_id = ? AND ${v_74c502("c")}
        ORDER BY i.id DESC
        LIMIT 200`,
    )
    .bind(v_43e90c)
    .all<{
      id: number;
      inviteEmail: string | null;
      relation: string | null;
      grantOwner: number;
      expiresAt: string;
      usedAt: string | null;
      cancelledAt: string | null;
      createdAt: string;
      cloneId: number;
      cloneName: string;
      cloneUsername: string;
      cloneAvatarUrl: string | null;
      cloneType: string;
    }>();

  const v_5c2f9f = Date.now();
  const v_4622b9 = (v_18b8bf.results ?? []).map((v_cb35cb) => {
    let v_d308b5;
    if (v_cb35cb.usedAt) v_d308b5 = "accepted";
    else if (v_cb35cb.cancelledAt) v_d308b5 = "cancelled";
    else {
      const v_f900a6 = new Date(v_cb35cb.expiresAt.replace(" ", "T") + "Z").getTime();
      v_d308b5 = v_f900a6 < v_5c2f9f ? "expired" : "pending";
    }
    return {
      id: v_cb35cb.id,
      inviteEmail: v_cb35cb.inviteEmail,
      relation: v_cb35cb.relation,
      grantOwner: v_cb35cb.grantOwner === 1,
      expiresAt: v_cb35cb.expiresAt,
      usedAt: v_cb35cb.usedAt,
      cancelledAt: v_cb35cb.cancelledAt,
      createdAt: v_cb35cb.createdAt,
      status: v_d308b5,
      clone: {
        id: v_cb35cb.cloneId,
        name: v_cb35cb.cloneName,
        username: v_cb35cb.cloneUsername,
        avatarUrl: v_cb35cb.cloneAvatarUrl,
        cloneType: v_cb35cb.cloneType,
      },
    };
  });
  return v_3f4e2e.json({ items: v_4622b9 });
});

v_de7ba7.post("/me/devices", v_6690d9, async (v_3f4e2e) => {
  const v_43e90c = v_3f4e2e.get("userId")!;
  const v_4d33b2 = await v_3f4e2e.req.json().catch(() => ({})) as {
    deviceId?: string;
    pushToken?: string;
    platform?: "ios" | "android" | "web";
  };
  if (!v_4d33b2.deviceId || !v_4d33b2.pushToken || !v_4d33b2.platform) {
    throw new v_3ebe58("VALIDATION_FAILED", "deviceId, pushToken, platform required.");
  }

  await v_3f4e2e.env.DB
    .prepare(
      `UPDATE user_devices SET is_active = 0, updated_at = CURRENT_TIMESTAMP
         WHERE push_token = ? AND is_active = 1 AND NOT (user_id = ? AND device_id = ?)`,
    )
    .bind(v_4d33b2.pushToken, v_43e90c, v_4d33b2.deviceId)
    .run();
  await v_3f4e2e.env.DB
    .prepare(
      `INSERT INTO user_devices (user_id, device_id, push_token, platform, is_active, last_active_at)
       VALUES (?, ?, ?, ?, 1, CURRENT_TIMESTAMP)
       ON CONFLICT(user_id, device_id) DO UPDATE SET
         push_token = excluded.push_token,
         platform   = excluded.platform,
         is_active  = 1,
         last_active_at = CURRENT_TIMESTAMP,
         updated_at = CURRENT_TIMESTAMP`,
    )
    .bind(v_43e90c, v_4d33b2.deviceId, v_4d33b2.pushToken, v_4d33b2.platform)
    .run();

  return v_3f4e2e.json({ ok: true });
});

v_de7ba7.get("/me/clones", v_6690d9, async (v_3f4e2e) => {
  const v_43e90c = v_3f4e2e.get("userId")!;
  const v_18b8bf = await v_3f4e2e.env.DB
    .prepare(
      `SELECT
          c.id,
          c.name,
          c.username,
          c.description,
          c.clone_type     AS cloneType,
          c.category,
          c.visibility,
          c.avatar_url     AS avatarUrl,
          c.cover_image_url AS coverImageUrl,
          c.training_status AS trainingStatus,
          c.owner_id       AS ownerId,
          c.created_at     AS createdAt,
          c.l1_profile     AS l1ProfileJson,
          c.pipeline       AS pipeline,
          c.viseme_prefix  AS visemePrefix,
          c.avatar_sdk_glb_url AS avatarSdkGlbUrl,
          (CASE WHEN c.owner_id = ? THEN 'owner' ELSE 'coowner' END) AS myRole,
          (SELECT COUNT(*) FROM clone_shares s
            WHERE s.clone_id = c.id AND s.status = 'accepted') AS coownerCount,
          (SELECT COALESCE(SUM(f.likes_count), 0) FROM feeds f
            WHERE f.clone_id = c.id) AS likesCount,
          (SELECT COUNT(*) FROM feed_comments fc
             JOIN feeds f2 ON f2.id = fc.feed_id
             WHERE f2.clone_id = c.id) AS commentsCount,
          COALESCE(cs.followers_count, 0) AS followersCount,
          COALESCE(cs.messages_count, 0) AS messagesCount
         FROM clones c
         LEFT JOIN clone_stats cs ON cs.clone_id = c.id
        WHERE ${v_74c502("c")}
          AND (
            c.owner_id = ?
            OR c.id IN (
              SELECT s.clone_id FROM clone_shares s
              WHERE s.target_user_id = ? AND s.status = 'accepted'
            )
          )
        ORDER BY c.id DESC
        LIMIT 200`,
    )
    .bind(v_43e90c, v_43e90c, v_43e90c)
    .all();

  const v_8b86f5 = (v_18b8bf.results ?? []).map((v_cb35cb) => (v_cb35cb as { id: number }).id);
  const v_65d2c1 = new Map<number, string[]>();
  if (v_8b86f5.length > 0) {
    const v_1cdc07 = v_8b86f5.map(() => "?").join(",");
    const v_b52787 = (
      await v_3f4e2e.env.DB
        .prepare(
          `SELECT clone_id, interest FROM clone_interests
            WHERE clone_id IN (${v_1cdc07})`,
        )
        .bind(...v_8b86f5)
        .all<{ clone_id: number; interest: string }>()
    ).results ?? [];
    for (const v_b07d8e of v_b52787) {
      const v_d0c056 = v_65d2c1.get(v_b07d8e.clone_id) ?? [];
      v_d0c056.push(v_b07d8e.interest);
      v_65d2c1.set(v_b07d8e.clone_id, v_d0c056);
    }
  }

  const v_4622b9 = (v_18b8bf.results ?? []).map((v_cb35cb) => {
    const v_3ac7e7 = v_cb35cb as Record<string, unknown> & { id: number; l1ProfileJson?: string | null };
    let v_564b6a = null;
    if (v_3ac7e7.l1ProfileJson) {
      try {
        const v_8decf8 = JSON.parse(v_3ac7e7.l1ProfileJson) as { attrs?: Record<string, string>; notes?: string };
        v_564b6a = { attrs: v_8decf8.attrs ?? {}, notes: v_8decf8.notes ?? "" };
      } catch {

      }
    }
    const { l1ProfileJson: v_9bd854, ...v_83bbcd } = v_3ac7e7;
    void v_9bd854;
    return {
      ...v_83bbcd,
      l1Profile: v_564b6a,
      interests: v_65d2c1.get(v_3ac7e7.id) ?? [],
    };
  });
  return v_3f4e2e.json({ items: v_4622b9 });
});

v_de7ba7.get("/me/clones/:cloneId/intimacy-events", v_6690d9, async (v_3f4e2e) => {
  const v_43e90c = v_3f4e2e.get("userId")!;
  const v_6e0fd3 = Number(v_3f4e2e.req.param("cloneId"));
  if (!Number.isInteger(v_6e0fd3) || v_6e0fd3 <= 0) {
    throw new v_3ebe58("VALIDATION_FAILED", "잘못된 페르소나 ID 에요.");
  }
  const v_eb25ce = await v_3f4e2e.env.DB
    .prepare(`SELECT owner_id AS ownerId FROM clones WHERE id = ? AND ${v_74c502()}`)
    .bind(v_6e0fd3)
    .first<{ ownerId: number }>();
  if (!v_eb25ce) throw new v_3ebe58("NOT_FOUND", "페르소나를 찾을 수 없어요.");
  const v_2aec08 = v_eb25ce.ownerId === v_43e90c;

  const v_f71b56 = new URL(v_3f4e2e.req.url);
  const v_cf2260 = Number(v_f71b56.searchParams.get("limit") ?? 50);
  const v_02be30 = Math.max(1, Math.min(200, Number.isFinite(v_cf2260) ? v_cf2260 : 50));
  const v_15c8c5 = v_f71b56.searchParams.get("cursor");
  const v_75cbf4 = v_15c8c5 ? Number(v_15c8c5) : null;

  const v_abcc8d = ["clone_id = ?"];
  const v_925171 = [v_6e0fd3];
  if (!v_2aec08) {
    v_abcc8d.push("user_id = ?");
    v_925171.push(v_43e90c);

    v_abcc8d.push(`1 = 1 ${v_991113("intimacy_events")}`);
  }
  if (v_75cbf4 && Number.isInteger(v_75cbf4) && v_75cbf4 > 0) {
    v_abcc8d.push("id < ?");
    v_925171.push(v_75cbf4);
  }
  const v_18b8bf = (
    await v_3f4e2e.env.DB
      .prepare(
        `SELECT id, action, score, feed_id AS feedId, created_at AS createdAt
           FROM intimacy_events
          WHERE ${v_abcc8d.join(" AND ")}
          ORDER BY id DESC
          LIMIT ?`,
      )
      .bind(...v_925171, v_02be30 + 1)
      .all<{
        id: number;
        action: string;
        score: number;
        feedId: number | null;
        createdAt: string;
      }>()
  ).results ?? [];

  const v_6bbe19 = v_18b8bf.length > v_02be30;
  const v_4622b9 = v_6bbe19 ? v_18b8bf.slice(0, v_02be30) : v_18b8bf;
  const v_64f859 = v_6bbe19 && v_4622b9.length > 0 ? v_4622b9[v_4622b9.length - 1]!.id : null;

  const v_87014f = v_2aec08
    ? "clone_id = ?"
    : `clone_id = ? AND user_id = ? ${v_991113("intimacy_events")}`;
  const v_74e89c = v_2aec08 ? [v_6e0fd3] : [v_6e0fd3, v_43e90c];
  const v_218436 = await v_3f4e2e.env.DB
    .prepare(
      `SELECT
         COALESCE(SUM(score), 0)                                            AS totalScore,
         SUM(CASE WHEN action = 'chat'  THEN score ELSE 0 END)              AS chatScore,
         SUM(CASE WHEN action = 'call'  THEN score ELSE 0 END)              AS callScore,
         SUM(CASE WHEN action = 'learn' THEN score ELSE 0 END)              AS learnScore,
         SUM(CASE WHEN action = 'feed'  THEN score ELSE 0 END)              AS feedScore,
         COUNT(*)                                                           AS eventCount
       FROM intimacy_events WHERE ${v_87014f}`,
    )
    .bind(...v_74e89c)
    .first<{
      totalScore: number;
      chatScore: number;
      callScore: number;
      learnScore: number;
      feedScore: number;
      eventCount: number;
    }>();

  return v_3f4e2e.json({
    summary: {
      totalScore: v_218436?.totalScore ?? 0,
      chat: v_218436?.chatScore ?? 0,
      call: v_218436?.callScore ?? 0,
      learn: v_218436?.learnScore ?? 0,
      feed: v_218436?.feedScore ?? 0,
      eventCount: v_218436?.eventCount ?? 0,
    },
    items: v_4622b9,
    nextCursor: v_64f859,
  });
});

v_de7ba7.post("/me/delete/gdpr", v_6690d9, async (v_3f4e2e) => {
  const v_43e90c = v_3f4e2e.get("userId")!;
  const v_a1651b = v_3f4e2e.env.DB;

  const v_4d33b2 = (await v_3f4e2e.req.json().catch(() => ({}))) as { withXrun?: boolean };
  void v_4d33b2; 

  let v_9550e4 = {
    attempted: false,
    closed: false,
  };

  const v_213c33 = await v_a1651b
    .prepare(`SELECT xrun_member_id FROM users WHERE id = ?`)
    .bind(v_43e90c)
    .first<{ xrun_member_id: number | null }>();
  const v_88fe80 = v_213c33?.xrun_member_id ?? null;
  if (v_88fe80) {
    const { getXrunMemberInfo: v_d19f98, closeXrunMember: v_a33f6b, markAfterlifeDeletedOnXrun: v_a23589 } =
      await import("../lib/xrun");
    const v_34d5e3 = await v_d19f98(v_3f4e2e.env, v_88fe80);
    if (v_34d5e3.ok) {
      const v_aa632d = (v_34d5e3.appSource ?? "").toLowerCase() === "afterlife";
      if (v_aa632d) {
        const v_8f00b9 = await v_a33f6b(v_3f4e2e.env, v_88fe80);
        v_9550e4 = { attempted: true, closed: v_8f00b9.closed, reason: v_8f00b9.reason };
      } else {
        v_9550e4 = {
          attempted: true,
          closed: false,
          reason: `kept (app_source=${v_34d5e3.appSource ?? "null"})`,
        };
      }
    } else {

      v_9550e4 = {
        attempted: false,
        closed: false,
        reason: v_34d5e3.missing ? "xrun member missing (auto-unlinked)" : `lookup failed: ${v_34d5e3.reason}`,
      };
    }

    try {
      await v_a23589(v_3f4e2e.env, v_88fe80);
    } catch (v_49263d) {
      console.warn("[gdpr] markAfterlifeDeletedOnXrun failed:", (v_49263d as Error).message);
    }
  }

  const v_e2026a = [];
  const v_d1b635 = await v_a1651b
    .prepare(`SELECT phone, age_enc FROM users WHERE id = ?`)
    .bind(v_43e90c)
    .first<{ phone: string | null; age_enc: string | null }>();
  for (const v_3263c7 of [v_d1b635?.phone, v_d1b635?.age_enc]) {
    if (v_3263c7) {
      const v_389afb = v_8ea38c(v_3263c7);
      if (v_389afb) v_e2026a.push(v_389afb);
    }
  }

  const v_14089c = (
    await v_a1651b
      .prepare(
        `SELECT id, content FROM messages
          WHERE content IS NOT NULL
            AND (user_id = ?
                 OR clone_id IN (SELECT id FROM clones WHERE owner_id = ?))`,
      )
      .bind(v_43e90c, v_43e90c)
      .all<{ id: number; content: string | null }>()
  ).results;
  for (const v_cb35cb of v_14089c) {
    if (v_cb35cb.content) {
      const v_389afb = v_8ea38c(v_cb35cb.content);
      if (v_389afb) v_e2026a.push(v_389afb);
    }
  }

  for (const v_389afb of v_e2026a) {
    await v_b31343(v_a1651b, v_389afb);
  }

  await v_a1651b
    .prepare(
      `UPDATE users
          SET phone = NULL,
              age_enc = NULL,
              age = NULL,
              name = '',
              email = 'deletedmember' || CAST(id AS TEXT),
              gender = NULL,
              avatar_url = NULL,
              funnel_stage = 'deleted',
              marketing_consent = 0
        WHERE id = ?`,
    )
    .bind(v_43e90c)
    .run();

  await v_a1651b
    .prepare(`DELETE FROM user_interests WHERE user_id = ?`)
    .bind(v_43e90c)
    .run();

  const v_2c4648 = await v_a1651b
    .prepare(
      `UPDATE messages
          SET content = NULL, status = 'purged', purged_at = CURRENT_TIMESTAMP
        WHERE content IS NOT NULL
          AND (user_id = ?
               OR clone_id IN (SELECT id FROM clones WHERE owner_id = ?))`,
    )
    .bind(v_43e90c, v_43e90c)
    .run();

  await v_a1651b
    .prepare(
      `UPDATE users
          SET deletion_state = 'hard_deleted',
              deleted_at = CURRENT_TIMESTAMP
        WHERE id = ?`,
    )
    .bind(v_43e90c)
    .run();

  const v_ad5d03 = await v_a1651b
    .prepare(
      `UPDATE clones
          SET deletion_state = 'hard_deleted',
              deleted_at = CURRENT_TIMESTAMP,
              name = 'deletedclone' || CAST(id AS TEXT),
              description = NULL,
              avatar_url = NULL,
              cover_image_url = NULL
        WHERE owner_id = ?`,
    )
    .bind(v_43e90c)
    .run();

  try {
    const v_2bcd5a = await v_344b9e(v_3f4e2e.env, v_43e90c);
    console.log(
      `[gdpr] ontology purged: ont=${v_2bcd5a.ontRows} person=${v_2bcd5a.personRows} kv=${v_2bcd5a.kvKeys} vec=${v_2bcd5a.vectorRows}`,
    );
  } catch (v_49263d) {
    console.error(
      `[gdpr] CRITICAL: ontology purge FAILED for user ${v_43e90c} — 재시도 필요: ${(v_49263d as Error).message}`,
    );
  }

  await v_74defc(v_3f4e2e, {
    userId: v_43e90c,
    action: "user.gdpr_delete",
    details: {
      shredded_deks: v_e2026a.length,
      purged_messages: v_2c4648.meta.changes ?? 0,
      purged_clones: v_ad5d03.meta?.changes ?? 0,
    },
  });
  return v_3f4e2e.json({
    ok: true,
    state: "hard_deleted",
    shreddedDekCount: v_e2026a.length,
    purgedMessages: v_2c4648.meta.changes ?? 0,
    purgedClones: v_ad5d03.meta?.changes ?? 0,
    xrunClose: v_9550e4,
  });
});

v_de7ba7.get("/:id/followed-clones", v_6690d9, async (v_3f4e2e) => {
  const v_66c633 = Number(v_3f4e2e.req.param("id"));
  if (!Number.isInteger(v_66c633) || v_66c633 <= 0) {
    throw new v_3ebe58("VALIDATION_FAILED", "Invalid user id.");
  }
  const v_43e90c = v_3f4e2e.get("userId")!;
  if (v_66c633 !== v_43e90c) {
    throw new v_3ebe58("FORBIDDEN", "Can only view your own follow list.");
  }

  const v_18b8bf = (
    await v_3f4e2e.env.DB
      .prepare(
        `SELECT c.id, c.name, c.username, c.description, c.clone_type, c.category, c.avatar_url, c.created_at,
                COALESCE(s.followers_count, 0) AS followers_count,
                COALESCE(s.messages_count, 0)  AS messages_count,
                COALESCE(s.gifts_count, 0)     AS gifts_count,
                (SELECT id FROM feeds WHERE clone_id = c.id ORDER BY id DESC LIMIT 1) AS latest_feed_id,
                (SELECT COALESCE(SUM(f.likes_count), 0) FROM feeds f
                  WHERE f.clone_id = c.id) AS total_likes,
                (SELECT COUNT(*) FROM feed_comments fc
                   JOIN feeds f2 ON f2.id = fc.feed_id
                   WHERE f2.clone_id = c.id) AS total_comments,
                -- per-(user, clone) 상호작용 카운터 (기획서 정의)
                COALESCE(uci.chat_count, 0)  AS my_chat,
                COALESCE(uci.call_count, 0)  AS my_call,
                COALESCE(uci.learn_count, 0) AS my_learn,
                COALESCE(uci.feed_count, 0)  AS my_feed,
                -- 친밀도 °C — 친밀도 활동 내역 모달(intimacy_events 합계)과 동일 소스로 통일.
                --   (uci.intimacy_score 가 이벤트와 어긋나 0 으로 뜨던 문제 → 이벤트 SUM 으로 직접 계산, 100 상한)
                COALESCE((SELECT MIN(100, SUM(ie.score)) FROM intimacy_events ie
                           WHERE ie.user_id = ? AND ie.clone_id = c.id ${v_991113("ie")}), 0) AS my_intimacy,
                -- 본인 페르소나 여부 — 클라이언트가 '팔로우' 버튼 숨김 처리.
                (c.owner_id = ?) AS is_own
           FROM clones c
           LEFT JOIN clone_stats s ON s.clone_id = c.id
           LEFT JOIN user_clone_interactions uci
                  ON uci.user_id = ? AND uci.clone_id = c.id
          WHERE ${v_74c502("c")}
            -- 2026-10-25: 소유자가 계정 비활성화한 클론은 팔로잉 탭에서 숨김(공동관리자 예외 없음).
            AND ${v_3ca92e("c.owner_id")}
            -- 소유자가 삭제(soft_deleted)한 페르소나는 즉시 구독 목록에서 제외.
            --   검색/피드와 동일 정책(active 만) — T-201: 술어를 cloneActiveSql() 로 통일.
            AND c.id NOT IN (SELECT clone_id FROM clone_blocks WHERE user_id = ?)
            -- 차단한 '유저'가 소유한 페르소나는 구독 목록에서도 제외 (검색/피드와 동일).
            AND c.owner_id NOT IN (SELECT blocked_id FROM user_blocks WHERE blocker_id = ?)
            AND (
              -- 본인이 만든 페르소나
              c.owner_id = ?
              OR
              -- 또는 본인이 팔로우 중인 페르소나
              c.id IN (SELECT clone_id FROM clone_follows WHERE user_id = ?)
            )
          ORDER BY c.created_at DESC, c.id DESC`,
      )

      .bind(v_43e90c, v_43e90c, v_43e90c, v_43e90c, v_43e90c, v_43e90c, v_43e90c)
      .all<{
        id: number;
        name: string;
        username: string;
        description: string | null;
        clone_type: string;
        category: string | null;
        avatar_url: string | null;
        created_at: string;
        followers_count: number;
        messages_count: number;
        gifts_count: number;
        latest_feed_id: number | null;
        total_likes: number;
        total_comments: number;
        my_chat: number;
        my_call: number;
        my_learn: number;
        my_feed: number;
        my_intimacy: number;
        is_own: number;
      }>()
  ).results;

  const v_a3c713 = v_18b8bf.map((v_cb35cb) => v_cb35cb.id);
  const v_9afb14 = new Map<number, string[]>();
  if (v_a3c713.length > 0) {
    const v_1cdc07 = v_a3c713.map(() => "?").join(",");
    const v_b07d8e = (
      await v_3f4e2e.env.DB
        .prepare(
          `SELECT clone_id, interest FROM clone_interests
            WHERE clone_id IN (${v_1cdc07})`,
        )
        .bind(...v_a3c713)
        .all<{ clone_id: number; interest: string }>()
    ).results ?? [];
    for (const v_3ac7e7 of v_b07d8e) {
      const v_d0c056 = v_9afb14.get(v_3ac7e7.clone_id) ?? [];
      v_d0c056.push(v_3ac7e7.interest);
      v_9afb14.set(v_3ac7e7.clone_id, v_d0c056);
    }
  }

  const v_1e80bb = v_18b8bf.map((v_cb35cb) => v_cb35cb.id);
  const v_ff3805 = new Set<number>();
  if (v_1e80bb.length > 0) {
    const v_1cdc07 = v_1e80bb.map(() => "?").join(",");
    const v_59d4e3 = (
      await v_3f4e2e.env.DB
        .prepare(
          `SELECT DISTINCT f.clone_id AS clone_id FROM feed_likes fl
             JOIN feeds f ON f.id = fl.feed_id
            WHERE fl.user_id = ? AND f.clone_id IN (${v_1cdc07})`,
        )
        .bind(v_43e90c, ...v_1e80bb)
        .all<{ clone_id: number }>()
    ).results ?? [];
    for (const v_3ac7e7 of v_59d4e3) v_ff3805.add(v_3ac7e7.clone_id);
  }

  return v_3f4e2e.json({
    items: v_18b8bf.map((v_cb35cb) => ({
      id: v_cb35cb.id,
      name: v_cb35cb.name,
      username: v_cb35cb.username,
      description: v_cb35cb.description,
      cloneType: v_cb35cb.clone_type,
      category: v_cb35cb.category,
      avatarUrl: v_cb35cb.avatar_url,
      interests: v_9afb14.get(v_cb35cb.id) ?? [],
      stats: {
        followers: v_cb35cb.followers_count,
        messages: v_cb35cb.messages_count,
        gifts: v_cb35cb.gifts_count,

        likes: v_cb35cb.total_likes,
        comments: v_cb35cb.total_comments,
      },

      latestFeed: {
        feedId: v_cb35cb.latest_feed_id,
        likedByMe: v_ff3805.has(v_cb35cb.id),
      },

      myInteractions: {
        chat: v_cb35cb.my_chat,
        call: v_cb35cb.my_call,
        learn: v_cb35cb.my_learn,
        feed: v_cb35cb.my_feed,
        total: v_cb35cb.my_chat + v_cb35cb.my_call + v_cb35cb.my_learn + v_cb35cb.my_feed,
        intimacy: Math.min(100, Math.max(0, v_cb35cb.my_intimacy)),
      },

      isOwn: !!v_cb35cb.is_own,
      createdAt: v_cb35cb.created_at,
    })),
  });
});

v_de7ba7.get("/me/blocks", v_6690d9, async (v_3f4e2e) => {
  const v_43e90c = v_3f4e2e.get("userId")!;

  const v_c2273d = (
    await v_3f4e2e.env.DB
      .prepare(
        `SELECT b.id           AS blockId,
                b.created_at   AS createdAt,
                c.id           AS cloneId,
                c.name         AS cloneName,
                c.username     AS cloneUsername,
                c.avatar_url   AS cloneAvatarUrl,
                c.clone_type   AS cloneType,
                c.owner_id     AS cloneOwnerId,
                c.visibility   AS cloneVisibility
           FROM clone_blocks b
           JOIN clones c ON c.id = b.clone_id
          WHERE b.user_id = ? AND ${v_74c502("c")}
          ORDER BY b.id DESC`,
      )
      .bind(v_43e90c)
      .all<{
        blockId: number;
        createdAt: string;
        cloneId: number;
        cloneName: string;
        cloneUsername: string;
        cloneAvatarUrl: string | null;
        cloneType: string;
        cloneOwnerId: number;
        cloneVisibility: string;
      }>()
  ).results;

  const v_a7be75 = (
    await v_3f4e2e.env.DB
      .prepare(
        `SELECT b.id          AS blockId,
                b.created_at  AS createdAt,
                u.id          AS uId,
                u.name        AS uName,
                u.email       AS uEmail,
                u.avatar_url  AS uAvatarUrl
           FROM user_blocks b
           JOIN users u ON u.id = b.blocked_id
          WHERE b.blocker_id = ?
          ORDER BY b.id DESC`,
      )
      .bind(v_43e90c)
      .all<{
        blockId: number;
        createdAt: string;
        uId: number;
        uName: string | null;
        uEmail: string;
        uAvatarUrl: string | null;
      }>()
  ).results;

  const v_8ac21a = v_c2273d.map((v_cb35cb) => ({
    blockId: v_cb35cb.blockId,
    createdAt: v_cb35cb.createdAt,
    type: "clone" as const,
    clone: {
      id: v_cb35cb.cloneId,
      name: v_cb35cb.cloneName,
      username: v_cb35cb.cloneUsername,
      avatarUrl: v_cb35cb.cloneAvatarUrl,
      cloneType: v_cb35cb.cloneType,
      ownerId: v_cb35cb.cloneOwnerId,
      visibility: v_cb35cb.cloneVisibility,
    },
  }));
  const v_aae3d3 = v_a7be75.map((v_cb35cb) => ({
    blockId: v_cb35cb.blockId,
    createdAt: v_cb35cb.createdAt,
    type: "user" as const,
    user: {
      id: v_cb35cb.uId,
      name: v_cb35cb.uName,
      email: v_8cf86b(v_cb35cb.uEmail),
      avatarUrl: v_cb35cb.uAvatarUrl,
    },
  }));

  const v_4622b9 = [...v_8ac21a, ...v_aae3d3].sort((v_779914, v_148ff6) =>
    v_779914.createdAt < v_148ff6.createdAt ? 1 : v_779914.createdAt > v_148ff6.createdAt ? -1 : 0,
  );

  return v_3f4e2e.json({ items: v_4622b9 });
});

v_de7ba7.get("/me/reports/made", v_6690d9, async (v_3f4e2e) => {
  const v_43e90c = v_3f4e2e.get("userId")!;

  const v_18b8bf = (
    await v_3f4e2e.env.DB
      .prepare(
        `SELECT * FROM (
           SELECT 'user' AS type, ur.id AS id, ur.reason AS reason, ur.status AS status,
                  ur.created_at AS createdAt, ur.reviewed_at AS reviewedAt,
                  COALESCE(ur.reporter_message, ur.admin_message) AS adminMessage,
                  tu.name AS targetName, COALESCE(tu.email, '') AS targetEmail, ur.target_id AS targetId
             FROM user_reports ur
             JOIN users tu ON tu.id = ur.target_id
            WHERE ur.reporter_id = ?
           UNION ALL
           SELECT 'clone' AS type, cr.id AS id, cr.reason AS reason, cr.status AS status,
                  cr.created_at AS createdAt, cr.reviewed_at AS reviewedAt,
                  COALESCE(cr.reporter_message, cr.admin_message) AS adminMessage,
                  c.name AS targetName, COALESCE(c.username, '') AS targetEmail, cr.clone_id AS targetId
             FROM clone_reports cr
             JOIN clones c ON c.id = cr.clone_id
            WHERE cr.user_id = ?
           UNION ALL
           SELECT 'comment' AS type, cmr.id AS id, cmr.reason AS reason, cmr.status AS status,
                  cmr.created_at AS createdAt, cmr.reviewed_at AS reviewedAt,
                  COALESCE(cmr.reporter_message, cmr.admin_message) AS adminMessage,
                  COALESCE(au.name, '댓글') AS targetName, COALESCE(au.email, '') AS targetEmail, cmr.comment_id AS targetId
             FROM comment_reports cmr
             LEFT JOIN feed_comments fc ON fc.id = cmr.comment_id
             LEFT JOIN users au ON au.id = fc.user_id
            WHERE cmr.user_id = ?
         )
         ORDER BY createdAt DESC
         LIMIT 100`,
      )
      .bind(v_43e90c, v_43e90c, v_43e90c)
      .all()
  ).results;
  return v_3f4e2e.json({ items: v_18b8bf });
});

v_de7ba7.get("/me/reports/received", v_6690d9, async (v_3f4e2e) => {
  const v_43e90c = v_3f4e2e.get("userId")!;

  const v_4622b9 = (
    await v_3f4e2e.env.DB
      .prepare(
        `SELECT w.report_id AS id, w.report_type AS reportType,
                w.reason AS warningReason, w.created_at AS warnedAt,
                COALESCE(ur.reason, cr.reason, cmr.reason) AS reason,
                COALESCE(ur.created_at, cr.created_at, cmr.created_at) AS createdAt,
                COALESCE(ur.reviewed_at, cr.reviewed_at, cmr.reviewed_at) AS reviewedAt,
                COALESCE(ur.target_message, ur.admin_message,
                         cr.target_message, cr.admin_message,
                         cmr.target_message, cmr.admin_message) AS adminMessage,
                COALESCE(c.name, cc.name) AS cloneName,
                fc.content AS content
           FROM user_warnings w
           LEFT JOIN user_reports ur    ON w.report_type = 'user'    AND ur.id  = w.report_id
           LEFT JOIN clone_reports cr   ON w.report_type = 'clone'   AND cr.id  = w.report_id
           LEFT JOIN clones c           ON w.report_type = 'clone'   AND c.id   = cr.clone_id
           LEFT JOIN comment_reports cmr ON w.report_type = 'comment' AND cmr.id = w.report_id
           LEFT JOIN feed_comments fc   ON w.report_type = 'comment' AND fc.id  = cmr.comment_id
           LEFT JOIN clones cc          ON w.report_type = 'comment' AND cc.id  = cmr.clone_id
          WHERE w.user_id = ?
          ORDER BY w.created_at DESC
          LIMIT 100`,
      )
      .bind(v_43e90c)
      .all()
  ).results;
  const v_8718c0 = await v_3f4e2e.env.DB
    .prepare(`SELECT COUNT(*) AS n FROM user_warnings WHERE user_id = ?`)
    .bind(v_43e90c)
    .first<{ n: number }>();
  const v_ceb55a = await v_3f4e2e.env.DB
    .prepare(`SELECT suspended_until AS s FROM users WHERE id = ?`)
    .bind(v_43e90c)
    .first<{ s: string | null }>();
  return v_3f4e2e.json({
    items: v_4622b9,
    warningCount: v_8718c0?.n ?? 0,
    suspendedUntil: v_ceb55a?.s ?? null,
  });
});

v_de7ba7.delete("/me/devices/:id", v_6690d9, async (v_3f4e2e) => {
  const v_43e90c = v_3f4e2e.get("userId")!;
  const v_eb3eac = Number(v_3f4e2e.req.param("id"));
  if (!Number.isInteger(v_eb3eac) || v_eb3eac <= 0) {
    throw new v_3ebe58("VALIDATION_FAILED", "device id invalid.");
  }
  const v_8f00b9 = await v_3f4e2e.env.DB
    .prepare(`UPDATE user_devices SET is_active = 0 WHERE id = ? AND user_id = ?`)
    .bind(v_eb3eac, v_43e90c)
    .run();
  if ((v_8f00b9.meta?.changes ?? 0) === 0) throw new v_3ebe58("NOT_FOUND", "Device not found.");
  return v_3f4e2e.json({ ok: true });
});

v_de7ba7.get("/me/transactions", v_6690d9, async (v_3f4e2e) => {
  const v_43e90c = v_3f4e2e.get("userId")!;
  const v_f71b56 = new URL(v_3f4e2e.req.url);
  const v_cf2260 = Number(v_f71b56.searchParams.get("limit") ?? 20);
  const v_02be30 = Math.max(1, Math.min(100, Number.isFinite(v_cf2260) ? v_cf2260 : 20));

  const v_18b8bf = (
    await v_3f4e2e.env.DB
      .prepare(
        `SELECT g.id, g.sender_user_id AS senderId, g.owner_user_id AS ownerId,
                g.clone_id AS cloneId, g.gift_id AS giftId, g.gift_name AS giftName,
                g.total_amount AS totalAmount, g.company_amount AS companyAmount,
                g.owner_amount AS ownerAmount,
                g.status, g.tx_company AS txCompany, g.tx_owner AS txOwner,
                g.created_at AS createdAt, g.completed_at AS completedAt,
                c.name AS cloneName, c.avatar_url AS cloneAvatarUrl
           FROM gift_logs g
           LEFT JOIN clones c ON c.id = g.clone_id
          WHERE (g.sender_user_id = ? OR g.owner_user_id = ?)
            AND g.status = 'sent'
          ORDER BY g.created_at DESC
          LIMIT ?`,
      )
      .bind(v_43e90c, v_43e90c, v_02be30)
      .all<{
        id: number;
        senderId: number;
        ownerId: number;
        cloneId: number;
        giftId: string;
        giftName: string;
        totalAmount: number;
        companyAmount: number;
        ownerAmount: number;
        status: string;
        txCompany: string | null;
        txOwner: string | null;
        createdAt: string;
        completedAt: string | null;
        cloneName: string | null;
        cloneAvatarUrl: string | null;
      }>()
  ).results;

  return v_3f4e2e.json({
    items: v_18b8bf.map((v_cb35cb) => {
      const v_f966e3 = v_cb35cb.senderId === v_43e90c;
      return {
        id: v_cb35cb.id,
        type: v_f966e3 ? "gift_sent" : "gift_received",

        amount: v_f966e3 ? -v_cb35cb.totalAmount : v_cb35cb.ownerAmount,
        sign: v_f966e3 ? "-" : "+",
        giftId: v_cb35cb.giftId,
        giftName: v_cb35cb.giftName,
        cloneId: v_cb35cb.cloneId,
        cloneName: v_cb35cb.cloneName,
        cloneAvatarUrl: v_cb35cb.cloneAvatarUrl,
        txHash: v_f966e3 ? v_cb35cb.txCompany : v_cb35cb.txOwner,
        createdAt: v_cb35cb.createdAt,
      };
    }),
  });
});

function v_586d97(c: Parameters<typeof v_6690d9>[0]): number {
  const v_479f05 = v_3f4e2e.req.param("id");
  const v_389afb = Number(v_479f05);
  if (!Number.isInteger(v_389afb) || v_389afb <= 0) {
    throw new v_3ebe58("VALIDATION_FAILED", "Invalid user id.");
  }
  return v_389afb;
}

v_de7ba7.post("/:id/follow", v_6690d9, async (v_3f4e2e) => {
  const v_b1de41 = v_586d97(v_3f4e2e);
  const v_43e90c = v_3f4e2e.get("userId")!;
  if (v_b1de41 === v_43e90c) {
    throw new v_3ebe58("VALIDATION_FAILED", "Cannot follow yourself.");
  }

  await v_5bb199(v_3f4e2e.env.DB, v_43e90c);

  const v_c3c3b0 = await v_3f4e2e.env.DB

    .prepare(`SELECT id FROM users WHERE id = ? AND deleted_at IS NULL AND deactivated_at IS NULL`)
    .bind(v_b1de41)
    .first<{ id: number }>();
  if (!v_c3c3b0) throw new v_3ebe58("NOT_FOUND", "User not found.");

  const v_cb35cb = await v_3f4e2e.env.DB
    .prepare(
      `INSERT OR IGNORE INTO user_follows (follower_id, followee_id) VALUES (?, ?)`,
    )
    .bind(v_43e90c, v_b1de41)
    .run();

  if ((v_cb35cb.meta?.changes ?? 0) > 0) {
    try {
      const v_380fb2 = await v_3f4e2e.env.DB
        .prepare(`SELECT name, email FROM users WHERE id = ?`)
        .bind(v_43e90c)
        .first<{ name: string | null; email: string | null }>();
      const v_6dd0ab =
        v_380fb2?.name || v_8cf86b(v_380fb2?.email) || "누군가";
      await v_c226a5(v_3f4e2e.env, {
        userId: v_b1de41,
        type: "user_follow",
        title: "✨ 새 팔로워",
        body: `${v_6dd0ab} 님이 회원님을 팔로우했어요`,
        templateKey: "user.follow",
        vars: { actorName: v_6fcc82(v_380fb2?.name || v_380fb2?.email?.split("@")[0]) },
        url: `afterlife://oth-path${v_43e90c}`,
        data: { followerId: v_43e90c },
        skipEmail: true,
      });
    } catch (v_49263d) {
      console.warn("[user.follow] notify failed:", v_49263d);
    }
  }
  return v_3f4e2e.json({ ok: true });
});

v_de7ba7.delete("/:id/follow", v_6690d9, async (v_3f4e2e) => {
  const v_b1de41 = v_586d97(v_3f4e2e);
  const v_43e90c = v_3f4e2e.get("userId")!;
  await v_3f4e2e.env.DB
    .prepare(
      `DELETE FROM user_follows WHERE follower_id = ? AND followee_id = ?`,
    )
    .bind(v_43e90c, v_b1de41)
    .run();
  return v_3f4e2e.json({ ok: true });
});

async function v_98e5f0(v_a1651b, v_b1de41, v_013af2): Promise<void> {
  if (v_b1de41 === v_013af2) return;
  const v_3ac7e7 = await v_a1651b
    .prepare(`SELECT 1 AS x FROM users WHERE id = ? AND deleted_at IS NULL AND deactivated_at IS NULL`)
    .bind(v_b1de41)
    .first<{ x: number }>();
  if (!v_3ac7e7) throw new v_3ebe58("NOT_FOUND", "User not found.");
}

v_de7ba7.get("/:id/followers", v_6690d9, async (v_3f4e2e) => {
  const v_b1de41 = v_586d97(v_3f4e2e);
  const v_013af2 = v_3f4e2e.get("userId")!;
  await v_98e5f0(v_3f4e2e.env.DB, v_b1de41, v_013af2);
  const v_f71b56 = new URL(v_3f4e2e.req.url);
  const v_cf2260 = Number(v_f71b56.searchParams.get("limit") ?? 50);
  const v_02be30 = Math.max(1, Math.min(200, Number.isFinite(v_cf2260) ? v_cf2260 : 50));
  const v_18b8bf = (
    await v_3f4e2e.env.DB
      .prepare(
        `SELECT uf.id          AS followId,
                uf.follower_id  AS userId,
                uf.created_at   AS createdAt,
                u.name          AS name,
                u.email         AS email,
                u.avatar_url    AS avatarUrl
           FROM user_follows uf
           JOIN users u ON u.id = uf.follower_id
          WHERE uf.followee_id = ?
            AND u.deletion_state = 'active'
            AND u.deleted_at IS NULL
            AND ${v_3ca92e("u.id")}
            AND uf.follower_id NOT IN (SELECT blocked_id FROM user_blocks WHERE blocker_id = ?)
          ORDER BY uf.id DESC
          LIMIT ?`,
      )
      .bind(v_b1de41, v_013af2, v_02be30)
      .all<{
        followId: number;
        userId: number;
        createdAt: string;
        name: string | null;
        email: string;
        avatarUrl: string | null;
      }>()
  ).results ?? [];
  return v_3f4e2e.json({
    items: v_18b8bf.map((v_cb35cb) => ({
      followId: v_cb35cb.followId,
      userId: v_cb35cb.userId,
      name: v_cb35cb.name,
      email: v_8cf86b(v_cb35cb.email),
      avatarUrl: v_cb35cb.avatarUrl,
      createdAt: v_cb35cb.createdAt,
    })),
  });
});

v_de7ba7.get("/:id/following", v_6690d9, async (v_3f4e2e) => {
  const v_b1de41 = v_586d97(v_3f4e2e);
  const v_013af2 = v_3f4e2e.get("userId")!;
  await v_98e5f0(v_3f4e2e.env.DB, v_b1de41, v_013af2);
  const v_f71b56 = new URL(v_3f4e2e.req.url);
  const v_cf2260 = Number(v_f71b56.searchParams.get("limit") ?? 50);
  const v_02be30 = Math.max(1, Math.min(200, Number.isFinite(v_cf2260) ? v_cf2260 : 50));
  const v_18b8bf = (
    await v_3f4e2e.env.DB
      .prepare(
        `SELECT uf.id          AS followId,
                uf.followee_id  AS userId,
                uf.created_at   AS createdAt,
                u.name          AS name,
                u.email         AS email,
                u.avatar_url    AS avatarUrl
           FROM user_follows uf
           JOIN users u ON u.id = uf.followee_id
          WHERE uf.follower_id = ?
            AND u.deletion_state = 'active'
            AND u.deleted_at IS NULL
            AND ${v_3ca92e("u.id")}
            AND uf.followee_id NOT IN (SELECT blocked_id FROM user_blocks WHERE blocker_id = ?)
          ORDER BY uf.id DESC
          LIMIT ?`,
      )
      .bind(v_b1de41, v_013af2, v_02be30)
      .all<{
        followId: number;
        userId: number;
        createdAt: string;
        name: string | null;
        email: string;
        avatarUrl: string | null;
      }>()
  ).results ?? [];
  return v_3f4e2e.json({
    items: v_18b8bf.map((v_cb35cb) => ({
      followId: v_cb35cb.followId,
      userId: v_cb35cb.userId,
      name: v_cb35cb.name,
      email: v_8cf86b(v_cb35cb.email),
      avatarUrl: v_cb35cb.avatarUrl,
      createdAt: v_cb35cb.createdAt,
    })),
  });
});

v_de7ba7.get("/:id", v_6690d9, async (v_3f4e2e) => {
  const v_b1de41 = v_586d97(v_3f4e2e);
  const v_013af2 = v_3f4e2e.get("userId")!;
  const v_a1651b = v_3f4e2e.env.DB;

  const v_3ac7e7 = await v_a1651b
    .prepare(

      `SELECT id, name, email, avatar_url AS avatarUrl, created_at AS createdAt
         FROM users WHERE id = ? AND deleted_at IS NULL AND (deactivated_at IS NULL OR id = ?)`,
    )
    .bind(v_b1de41, v_013af2)
    .first<{
      id: number;
      name: string | null;
      email: string;
      avatarUrl: string | null;
      createdAt: string;
    }>();
  if (!v_3ac7e7) throw new v_3ebe58("NOT_FOUND", "User not found.");

  const v_62676b = await v_a1651b
    .prepare(
      `SELECT
         (SELECT COUNT(*) FROM user_follows uf
            JOIN users u ON u.id = uf.follower_id
           WHERE uf.followee_id = ?
             AND u.deletion_state = 'active'
             AND u.deleted_at IS NULL
             AND ${v_3ca92e("u.id")}) AS followersCount,
         (SELECT COUNT(*) FROM user_follows uf
            JOIN users u ON u.id = uf.followee_id
           WHERE uf.follower_id = ?
             AND u.deletion_state = 'active'
             AND u.deleted_at IS NULL
             AND ${v_3ca92e("u.id")}) AS followingCount`,
    )
    .bind(v_b1de41, v_b1de41)
    .first<{ followersCount: number; followingCount: number }>();

  let v_b30b81 = false;
  let v_4258ec = false;
  if (v_013af2 !== v_b1de41) {
    const v_e84077 = await v_a1651b
      .prepare(
        `SELECT 1 AS x FROM user_follows
          WHERE follower_id = ? AND followee_id = ? LIMIT 1`,
      )
      .bind(v_013af2, v_b1de41)
      .first<{ x: number }>();
    v_b30b81 = !!v_e84077;

    const v_a37dd6 = await v_a1651b
      .prepare(
        `SELECT 1 AS x FROM user_blocks
          WHERE blocker_id = ? AND blocked_id = ? LIMIT 1`,
      )
      .bind(v_013af2, v_b1de41)
      .first<{ x: number }>();
    v_4258ec = !!v_a37dd6;
  }

  const v_e2cd33 =
    v_013af2 === v_b1de41
      ? ""
      : "AND c.visibility = 'public'";
  const v_3c44ec =
    v_013af2 === v_b1de41
      ? ""
      : "AND c.id NOT IN (SELECT clone_id FROM clone_blocks WHERE user_id = ?)";
  const v_bea9ea =
    v_013af2 === v_b1de41 ? [v_b1de41] : [v_b1de41, v_013af2];
  const v_8ffcf8 = (
    await v_a1651b
      .prepare(
        `SELECT c.id, c.name, c.username, c.description, c.clone_type AS cloneType,
                c.category, c.avatar_url AS avatarUrl, c.face_center_y AS faceCenterY,
                c.visibility, c.created_at AS createdAt,
                COALESCE(cs.followers_count, 0) AS followersCount,
                (SELECT COALESCE(SUM(f.likes_count), 0) FROM feeds f
                  WHERE f.clone_id = c.id) AS likesCount
           FROM clones c
           LEFT JOIN clone_stats cs ON cs.clone_id = c.id
          WHERE c.owner_id = ?
            AND ${v_74c502("c")}
            ${v_e2cd33}
            ${v_3c44ec}
          ORDER BY c.id DESC
          LIMIT 60`,
      )
      .bind(...v_bea9ea)
      .all<{
        id: number;
        name: string;
        username: string;
        description: string | null;
        cloneType: string;
        category: string | null;
        avatarUrl: string | null;
        faceCenterY: number | null;
        visibility: string;
        createdAt: string;
        followersCount: number;
        likesCount: number;
      }>()
  ).results ?? [];

  return v_3f4e2e.json({
    user: {
      id: v_3ac7e7.id,
      name: v_3ac7e7.name,

      email: v_013af2 === v_b1de41 ? v_3ac7e7.email : v_8cf86b(v_3ac7e7.email),
      avatarUrl: v_3ac7e7.avatarUrl,
      createdAt: v_3ac7e7.createdAt,
      followersCount: v_62676b?.followersCount ?? 0,
      followingCount: v_62676b?.followingCount ?? 0,
      isMe: v_013af2 === v_b1de41,
      isFollowing: v_b30b81,
      isBlocked: v_4258ec,
    },
    clones: v_8ffcf8.map((v_cb35cb) => ({
      id: v_cb35cb.id,
      name: v_cb35cb.name,
      username: v_cb35cb.username,
      description: v_cb35cb.description,
      cloneType: v_cb35cb.cloneType,
      category: v_cb35cb.category,
      avatarUrl: v_cb35cb.avatarUrl,
      faceCenterY: v_cb35cb.faceCenterY,
      visibility: v_cb35cb.visibility,
      followersCount: v_cb35cb.followersCount,
      likesCount: v_cb35cb.likesCount,
      createdAt: v_cb35cb.createdAt,
    })),
  });
});

v_de7ba7.post("/:id/block", v_6690d9, async (v_3f4e2e) => {
  const v_b1de41 = Number(v_3f4e2e.req.param("id"));
  if (!Number.isInteger(v_b1de41) || v_b1de41 <= 0) {
    throw new v_3ebe58("VALIDATION_FAILED", "잘못된 유저 ID 에요.");
  }
  const v_43e90c = v_3f4e2e.get("userId")!;
  if (v_43e90c === v_b1de41) {
    throw new v_3ebe58("VALIDATION_FAILED", "본인은 차단할 수 없어요.");
  }

  await v_3f4e2e.env.DB.batch([
    v_3f4e2e.env.DB.prepare(
      `INSERT OR IGNORE INTO user_blocks (blocker_id, blocked_id) VALUES (?, ?)`,
    ).bind(v_43e90c, v_b1de41),
    v_3f4e2e.env.DB.prepare(
      `DELETE FROM user_follows WHERE follower_id = ? AND followee_id = ?`,
    ).bind(v_43e90c, v_b1de41),
    v_3f4e2e.env.DB.prepare(
      `DELETE FROM user_follows WHERE follower_id = ? AND followee_id = ?`,
    ).bind(v_b1de41, v_43e90c),

    v_3f4e2e.env.DB.prepare(
      `DELETE FROM clone_follows
        WHERE user_id = ?
          AND clone_id IN (SELECT id FROM clones WHERE owner_id = ?)`,
    ).bind(v_43e90c, v_b1de41),
  ]);
  await v_74defc(v_3f4e2e, {
    userId: v_43e90c,
    action: "user.block",
    details: { targetId: v_b1de41 },
  });
  return v_3f4e2e.json({ ok: true, blocked: true });
});

v_de7ba7.delete("/:id/block", v_6690d9, async (v_3f4e2e) => {
  const v_b1de41 = Number(v_3f4e2e.req.param("id"));
  if (!Number.isInteger(v_b1de41) || v_b1de41 <= 0) {
    throw new v_3ebe58("VALIDATION_FAILED", "잘못된 유저 ID 에요.");
  }
  const v_43e90c = v_3f4e2e.get("userId")!;
  await v_3f4e2e.env.DB
    .prepare(`DELETE FROM user_blocks WHERE blocker_id = ? AND blocked_id = ?`)
    .bind(v_43e90c, v_b1de41)
    .run();
  return v_3f4e2e.json({ ok: true, blocked: false });
});

const v_59bd98 = v_1f4ea7.object({
  reason: v_1f4ea7.string().max(500).optional(),
});
v_de7ba7.post("/:id/report", v_6690d9, async (v_3f4e2e) => {
  const v_b1de41 = Number(v_3f4e2e.req.param("id"));
  if (!Number.isInteger(v_b1de41) || v_b1de41 <= 0) {
    throw new v_3ebe58("VALIDATION_FAILED", "잘못된 유저 ID 에요.");
  }
  const v_43e90c = v_3f4e2e.get("userId")!;
  if (v_43e90c === v_b1de41) {
    throw new v_3ebe58("VALIDATION_FAILED", "본인은 신고할 수 없어요.");
  }
  const v_4d33b2 = await v_4c95c2(v_3f4e2e, v_59bd98).catch(() => ({ reason: undefined }));

  await v_3f4e2e.env.DB.batch([
    v_3f4e2e.env.DB.prepare(
      `INSERT OR IGNORE INTO user_reports (reporter_id, target_id, reason)
         VALUES (?, ?, ?)`,
    ).bind(v_43e90c, v_b1de41, v_4d33b2.reason ?? null),
    v_3f4e2e.env.DB.prepare(
      `INSERT OR IGNORE INTO user_blocks (blocker_id, blocked_id) VALUES (?, ?)`,
    ).bind(v_43e90c, v_b1de41),
    v_3f4e2e.env.DB.prepare(
      `DELETE FROM user_follows WHERE follower_id = ? AND followee_id = ?`,
    ).bind(v_43e90c, v_b1de41),
    v_3f4e2e.env.DB.prepare(
      `DELETE FROM user_follows WHERE follower_id = ? AND followee_id = ?`,
    ).bind(v_b1de41, v_43e90c),
  ]);
  await v_74defc(v_3f4e2e, {
    userId: v_43e90c,
    action: "user.report",
    details: { targetId: v_b1de41, reason: v_4d33b2.reason ?? null },
  });
  return v_3f4e2e.json({ ok: true, reported: true, blocked: true });
});

