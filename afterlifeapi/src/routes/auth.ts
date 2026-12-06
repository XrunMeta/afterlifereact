import { v_b7c41b, type v_437670 } from "zmui";
import type { v_de0a25, v_273a0c } from "../lib/env";
import { v_3ebe58 } from "../lib/errors";
import { v_ae1ce0, v_4c95c2, v_1f4ea7 } from "../lib/validate";
import { v_54846c, v_1000e8, v_96aa7f } from "../lib/password";
import { v_85de88, v_a8614b } from "../lib/ale";
import { v_2ffe8e } from "../lib/hibp";
import {
  v_8ab5ff,
  v_27b603,
  v_e1c29b,
  v_56035d,
  v_91a253,
  v_bde6da,
  v_d81306,
} from "../lib/session";
import { v_7b7f5b, v_94117c } from "../lib/deactivation";
import { v_6690d9 } from "../middleware/auth";
import { v_f8ffae } from "../lib/penaltyGate";
import { v_115660 } from "../lib/adminWithdrawal";
import { v_74defc } from "../lib/logger";
import {
  v_b78f7e,
  v_c272bc,
  v_656e8b,
  v_09cc91,
} from "../lib/otp";

import { v_a32f1d } from "../lib/googleAuth";
import { v_bb3c56 } from "../lib/appleAuth";
import { v_4960d7 } from "../lib/credits";
import {
  v_6e4cc8,
  v_499cc6,
  v_a0ec33,
  v_937e23,
  v_3326b4,
  v_f748f8,
  v_77a220,
} from "../lib/xrun";
import { v_7808c0 } from "../lib/referralReward";

import { v_31fb59 } from "./users";

export const v_68f0aa = new v_b7c41b<v_de0a25>();

function v_e8cd3d(v_3a5fef): number {
  if (v_3a5fef.includes("T")) return new Date(v_3a5fef).getTime();
  return new Date(v_3a5fef.replace(" ", "T") + "Z").getTime();
}

v_68f0aa.get("/health", (v_3f4e2e) => v_3f4e2e.json({ ok: true, module: "auth" }));

function v_85a555(v_598ded): number {
  const v_35f85c = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v_598ded);
  if (!v_35f85c) throw new v_3ebe58("VALIDATION_FAILED", "Invalid birthDate format.");
  const [v_1f7c90, v_21e753, v_a12b48] = [v_35f85c[1], v_35f85c[2], v_35f85c[3]];
  const v_64877a = Number(v_1f7c90);
  const v_c307e0 = Number(v_21e753);
  const v_d5dda0 = Number(v_a12b48);
  if (!Number.isFinite(v_64877a) || !Number.isFinite(v_c307e0) || !Number.isFinite(v_d5dda0)) {
    throw new v_3ebe58("VALIDATION_FAILED", "Invalid birthDate.");
  }
  if (v_c307e0 < 1 || v_c307e0 > 12 || v_d5dda0 < 1 || v_d5dda0 > 31) {
    throw new v_3ebe58("VALIDATION_FAILED", "Invalid birthDate.");
  }

  const v_f52139 = new Date(Date.UTC(v_64877a, v_c307e0 - 1, v_d5dda0));
  if (
    v_f52139.getUTCFullYear() !== v_64877a ||
    v_f52139.getUTCMonth() !== v_c307e0 - 1 ||
    v_f52139.getUTCDate() !== v_d5dda0
  ) {
    throw new v_3ebe58("VALIDATION_FAILED", "Invalid birthDate.");
  }
  const v_5c2f9f = new Date();
  const v_51dd5a = v_5c2f9f.getUTCFullYear();
  const v_ca529e = v_5c2f9f.getUTCMonth() + 1;
  const v_ad0a4d = v_5c2f9f.getUTCDate();
  let v_2694bd = v_51dd5a - v_64877a;
  if (v_ca529e < v_c307e0 || (v_ca529e === v_c307e0 && v_ad0a4d < v_d5dda0)) v_2694bd -= 1;
  if (v_2694bd < 0 || v_2694bd > 150) {
    throw new v_3ebe58("VALIDATION_FAILED", "Invalid birthDate.");
  }
  return v_2694bd;
}

const v_a2381d = 14;

const v_7b8b17 = v_1f4ea7.object({
  email: v_ae1ce0(),

  password: v_1f4ea7.string().min(7).max(200).regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{7,}$/,
    "Password must be 7+ chars with lowercase, uppercase, and digit.",
  ),
  name: v_1f4ea7.string().min(1).max(80),

  verificationCode: v_1f4ea7.string().regex(/^\d{6}$/, "6-digit code required").optional(),
  googleIdToken: v_1f4ea7.string().min(20).optional(),

  appleIdentityToken: v_1f4ea7.string().min(20).optional(),
  phone: v_1f4ea7.string().min(4).max(40).optional(),
  gender: v_1f4ea7.enum(["male", "female", "other"]).optional(),

  birthDate: v_1f4ea7
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "birthDate must be YYYY-MM-DD"),
  interests: v_1f4ea7.array(v_1f4ea7.string().min(1).max(40)).max(20).optional(),

  country: v_1f4ea7.string().length(2).regex(/^[A-Z]{2}$/).optional(),
  mobileCode: v_1f4ea7.number().int().min(0).max(99999).optional(),
  region: v_1f4ea7.string().max(20).optional(),
  marketingConsent: v_1f4ea7.boolean().optional().default(false),
  deviceId: v_1f4ea7.string().min(1).max(200).optional(),
  pushToken: v_1f4ea7.string().min(1).max(500).optional(),
  platform: v_1f4ea7.enum(["ios", "android", "web"]).optional(),

  referralCode: v_1f4ea7.string().trim().max(20).optional(),
});

const v_192e7b = v_1f4ea7.object({
  email: v_ae1ce0(),
});

v_68f0aa.post("/email/request-code", async (v_3f4e2e) => {
  const v_4d33b2 = await v_4c95c2(v_3f4e2e, v_192e7b);
  await v_b78f7e(v_3f4e2e.env, v_4d33b2.email, "signup", v_3f4e2e.req.header("CF-Connecting-IP"));
  return v_3f4e2e.json({ ok: true, expiresInSec: 300 });
});

const v_0666ec = v_1f4ea7.object({ email: v_ae1ce0() });
v_68f0aa.post("/email/check-xrun", async (v_3f4e2e) => {
  const v_4d33b2 = await v_4c95c2(v_3f4e2e, v_0666ec);
  const [v_ed2073, v_76be17] = await Promise.all([

    v_3f4e2e.env.DB
      .prepare(`SELECT id FROM users WHERE email = ? AND deletion_state = 'active' AND deleted_at IS NULL LIMIT 1`)
      .bind(v_4d33b2.email)
      .first<{ id: number }>(),
    v_a0ec33(v_3f4e2e.env, v_4d33b2.email),
  ]);
  return v_3f4e2e.json({
    afterlifeExists: !!v_ed2073,
    xrunExists: !!v_76be17.found,
    email: v_4d33b2.email,
  });
});

const v_a55a85 = v_1f4ea7.object({ idToken: v_1f4ea7.string().min(20) });
v_68f0aa.post("/google/check", async (v_3f4e2e) => {
  const v_4d33b2 = await v_4c95c2(v_3f4e2e, v_a55a85);
  const v_931bf0 = await v_a32f1d(v_3f4e2e.env, v_4d33b2.idToken);

  const [v_ed2073, v_76be17] = await Promise.all([
    v_3f4e2e.env.DB
      .prepare(`SELECT id FROM users WHERE email = ? AND deleted_at IS NULL LIMIT 1`)
      .bind(v_931bf0.email)
      .first<{ id: number }>(),

    v_a0ec33(v_3f4e2e.env, v_931bf0.email),
  ]);

  return v_3f4e2e.json({
    afterlifeExists: !!v_ed2073,
    xrunExists: !!v_76be17.found,
    email: v_931bf0.email,
    name: v_931bf0.name ?? null,
    picture: v_931bf0.picture ?? null,
  });
});

async function v_8ec467(c: v_437670<v_de0a25>, v_43e90c, v_9816e7): Promise<void> {
  await v_3f4e2e.env.DB
    .prepare(`UPDATE users SET sso_consent_version = ?, sso_consent_at = CURRENT_TIMESTAMP WHERE id = ?`)
    .bind(v_31fb59, v_43e90c)
    .run();
  v_3f4e2e.executionCtx.waitUntil(
    v_3326b4(v_3f4e2e.env, v_9816e7, { service: true, location: true, privacy: true })
      .then((v_cb35cb) => { if (!v_cb35cb.ok) console.warn(`[auth.social.xrun] syncTermsToXrun failed: ${v_cb35cb.reason}`); }),
  );
}

const v_79d3b6 = v_1f4ea7.object({
  idToken: v_1f4ea7.string().min(20),
  deviceId: v_1f4ea7.string().min(1).max(200).optional(),
  pushToken: v_1f4ea7.string().min(1).max(500).optional(),
  platform: v_1f4ea7.enum(["ios", "android", "web"]).optional(),
});
v_68f0aa.post("/google", async (v_3f4e2e) => {
  const v_4d33b2 = await v_4c95c2(v_3f4e2e, v_79d3b6);
  const v_a1651b = v_3f4e2e.env.DB;

  await v_f8ffae(v_a1651b, v_4d33b2.deviceId);

  const v_931bf0 = await v_a32f1d(v_3f4e2e.env, v_4d33b2.idToken);

  let v_d1b635 = await v_a1651b
    .prepare(
      `SELECT id, name, email, funnel_stage AS funnelStage, deletion_state, banned_until, deleted_at FROM users
        WHERE email = ? LIMIT 1`,
    )
    .bind(v_931bf0.email)
    .first<{ id: number; name: string | null; email: string; funnelStage: string; deletion_state: string; banned_until: string | null; deleted_at: string | null }>();

  if (v_d1b635 && v_d1b635.deletion_state !== "active") {
    await v_115660(v_a1651b, v_d1b635.id);
    const v_bc285e = await v_a1651b
      .prepare(
        `UPDATE users
            SET deletion_state = 'active',
                soft_deleted_at = NULL,
                deleted_at = NULL,
                failed_login_count = 0,
                locked_until = NULL,
                -- 2026-11-10: 재가입(revive) 시 과거 동의 플래그를 전부 리셋 — 안 그러면
                --   face/call/location consent 모달이 "이미 동의함"으로 간주돼 안 뜬다.
                --   deletion.ts 는 user-initiated 탈퇴에서만 리셋하고 admin account_withdraw
                --   경로는 리셋 안 하므로, revive 지점에서 다시 한 번 리셋해 양 경로 모두 커버.
                face_biometric_consent = 0,
                face_consent_at = NULL,
                face_consent_version = NULL,
                call_learning_consent = 0,
                call_learning_consent_at = NULL,
                location_consent = 0,
                location_consent_at = NULL,
                marketing_consent = 0,
                updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
          RETURNING id, name, email, funnel_stage AS funnelStage, deletion_state, banned_until, deleted_at`,
      )
      .bind(v_d1b635.id)
      .first<{ id: number; name: string | null; email: string; funnelStage: string; deletion_state: string; banned_until: string | null; deleted_at: string | null }>();
    if (v_bc285e) v_d1b635 = v_bc285e;
    await v_74defc(v_3f4e2e, {
      userId: v_d1b635.id,
      action: "auth.google.revive",
      details: { sub: v_931bf0.sub, email: v_931bf0.email },
    });
  }

  if (!v_d1b635) {

    const v_c4820c = crypto.randomUUID() + crypto.randomUUID();
    const v_df7439 = await v_1000e8(v_c4820c);
    const v_ef7664 =
      v_931bf0.name ||
      [v_931bf0.given_name, v_931bf0.family_name].filter(Boolean).join(" ") ||
      v_931bf0.email.split("@")[0] ||
      "user";

    const v_81161e = await v_a1651b
      .prepare(

        `INSERT INTO users (name, email, password_hash, avatar_url)
         VALUES (?, ?, ?, ?)
         RETURNING id, name, email, funnel_stage AS funnelStage, deletion_state, banned_until, deleted_at`,
      )
      .bind(v_ef7664, v_931bf0.email, v_df7439, v_931bf0.picture ?? null)
      .first<{ id: number; name: string | null; email: string; funnelStage: string; deletion_state: string; banned_until: string | null; deleted_at: string | null }>();
    if (!v_81161e) throw new v_3ebe58("INTERNAL_ERROR", "Failed to create user.");
    v_d1b635 = v_81161e;

    try {
      const v_6bd187 = await v_6e4cc8(v_3f4e2e.env, {
        email: v_931bf0.email,
        name: v_ef7664,
      });
      let v_9816e7 = null;
      let v_3ac92c = null;
      let v_0cd34d = null;
      if (v_6bd187.status === "created" && v_6bd187.member) {
        v_9816e7 = v_6bd187.member;
        v_3ac92c = v_6bd187.guid ?? null;
        v_0cd34d = v_6bd187.wallet ?? null;
      } else if (v_6bd187.status === "duplicate") {
        const v_534695 = await v_a0ec33(v_3f4e2e.env, v_931bf0.email);
        if (v_534695.found && v_534695.member) {
          v_9816e7 = v_534695.member;
          v_3ac92c = v_534695.guid ?? null;
          v_0cd34d = v_534695.wallet ?? null;
        }
      }
      if (v_9816e7) {
        await v_a1651b
          .prepare(`UPDATE users SET xrun_member_id = ?, xrun_guid = ?, xrun_wallet = ?, xrun_linked_at = CURRENT_TIMESTAMP WHERE id = ?`)
          .bind(v_9816e7, v_3ac92c, v_0cd34d, v_81161e.id)
          .run();

        if (v_6bd187.status === "duplicate") await v_8ec467(v_3f4e2e, v_81161e.id, v_9816e7);
      } else {

        console.warn(`[auth.google.signup] xrun register failed user_id=${v_81161e.id}: ${v_6bd187.status} ${v_6bd187.reason ?? ""}`);
        await v_a1651b.prepare(`DELETE FROM users WHERE id = ?`).bind(v_81161e.id).run();
        throw new v_3ebe58("XRUN_REGISTRATION_FAILED", "XRUN 가입에 실패했어요. 잠시 후 다시 시도해 주세요.");
      }
    } catch (v_49263d) {
      if (v_49263d instanceof v_3ebe58) throw v_49263d;
      console.warn(`[auth.google.signup] xrun register error user_id=${v_81161e.id}:`, (v_49263d as Error).message);
      await v_a1651b.prepare(`DELETE FROM users WHERE id = ?`).bind(v_81161e.id).run();
      throw new v_3ebe58("XRUN_REGISTRATION_FAILED", "XRUN 가입에 실패했어요. 잠시 후 다시 시도해 주세요.");
    }

    await v_74defc(v_3f4e2e, {
      userId: v_81161e.id,
      action: "auth.google.signup",
      details: { sub: v_931bf0.sub, email: v_931bf0.email },
    });

    try {
      await v_4960d7(v_3f4e2e, v_81161e.id);
    } catch (v_49263d) {
      console.error(`[SIGNUP_GRANT_FAIL] user_id=${v_81161e.id} err=${(v_49263d as Error).message}`);
    }
  } else {

    if (v_d1b635.deletion_state !== "active") {
      throw new v_3ebe58("ACCOUNT_DELETED", "이미 탈퇴한 계정이에요.");
    }
    if (v_d1b635.banned_until && v_e8cd3d(v_d1b635.banned_until) > Date.now()) {
      throw new v_3ebe58("ACCOUNT_SUSPENDED", v_d81306, {
        bannedUntil: v_d1b635.banned_until,
      });
    }

    await v_7b7f5b(v_3f4e2e, v_d1b635.id);

    const v_cc65d6 = v_931bf0.email.split("@")[0];
    const v_771f4c =
      v_931bf0.name ||
      [v_931bf0.given_name, v_931bf0.family_name].filter(Boolean).join(" ");
    if (v_771f4c && v_d1b635.name === v_cc65d6) {
      await v_a1651b
        .prepare(`UPDATE users SET name = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`)
        .bind(v_771f4c, v_d1b635.id)
        .run();
      v_d1b635.name = v_771f4c;
    }

    await v_74defc(v_3f4e2e, {
      userId: v_d1b635.id,
      action: "auth.google.login",
      details: { sub: v_931bf0.sub },
    });
  }

  if (v_4d33b2.deviceId && v_4d33b2.pushToken) {
    await v_a1651b
      .prepare(
        `UPDATE user_devices SET is_active = 0, updated_at = CURRENT_TIMESTAMP
           WHERE push_token = ? AND user_id != ? AND is_active = 1`,
      )
      .bind(v_4d33b2.pushToken, v_d1b635.id)
      .run();
    await v_a1651b
      .prepare(
        `INSERT INTO user_devices (user_id, device_id, push_token, platform, last_active_at)
         VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
         ON CONFLICT(user_id, device_id) DO UPDATE SET
           push_token = excluded.push_token,
           platform   = excluded.platform,
           is_active  = 1,
           last_active_at = CURRENT_TIMESTAMP,
           updated_at = CURRENT_TIMESTAMP`,
      )
      .bind(v_d1b635.id, v_4d33b2.deviceId, v_4d33b2.pushToken, v_4d33b2.platform ?? "web")
      .run();
  }

  console.log(`[auth.google] success userId=${v_d1b635.id} email=${v_d1b635.email} name="${v_d1b635.name}" — queueing sync`);
  v_3f4e2e.executionCtx.waitUntil(v_f748f8(v_3f4e2e.env, v_d1b635.id, v_d1b635.email));

  const { accessToken: v_2ca7e0, refreshToken: v_dfaee3, accessExpiresIn: v_ff8c95 } = await v_8ab5ff(v_3f4e2e, v_d1b635.id, v_4d33b2.deviceId);
  v_56035d(v_3f4e2e, v_dfaee3);

  return v_3f4e2e.json({
    accessToken: v_2ca7e0,
    refreshToken: v_dfaee3,
    accessExpiresIn: v_ff8c95,
    user: {
      id: v_d1b635.id,
      name: v_d1b635.name,
      email: v_d1b635.email,
      funnelStage: v_d1b635.funnelStage,
    },
  });
});

const v_f92670 = v_1f4ea7.object({ identityToken: v_1f4ea7.string().min(20) });
v_68f0aa.post("/apple/check", async (v_3f4e2e) => {
  const v_4d33b2 = await v_4c95c2(v_3f4e2e, v_f92670);
  const v_931bf0 = await v_bb3c56(v_3f4e2e.env, v_4d33b2.identityToken);

  const [v_ed2073, v_76be17] = await Promise.all([
    v_3f4e2e.env.DB
      .prepare(`SELECT id FROM users WHERE email = ? AND deleted_at IS NULL LIMIT 1`)
      .bind(v_931bf0.email)
      .first<{ id: number }>(),
    v_a0ec33(v_3f4e2e.env, v_931bf0.email),
  ]);

  return v_3f4e2e.json({
    afterlifeExists: !!v_ed2073,
    xrunExists: !!v_76be17.found,
    email: v_931bf0.email,
    isPrivateEmail: v_931bf0.is_private_email,
  });
});

const v_ceba43 = v_1f4ea7.object({
  identityToken: v_1f4ea7.string().min(20),
  fullName: v_1f4ea7.object({ givenName: v_1f4ea7.string().nullable().optional(), familyName: v_1f4ea7.string().nullable().optional() }).optional(),
  deviceId: v_1f4ea7.string().min(1).max(200).optional(),
  pushToken: v_1f4ea7.string().min(1).max(500).optional(),
  platform: v_1f4ea7.enum(["ios", "android", "web"]).optional(),
});
v_68f0aa.post("/apple", async (v_3f4e2e) => {
  const v_4d33b2 = await v_4c95c2(v_3f4e2e, v_ceba43);
  const v_a1651b = v_3f4e2e.env.DB;

  await v_f8ffae(v_a1651b, v_4d33b2.deviceId);
  const v_931bf0 = await v_bb3c56(v_3f4e2e.env, v_4d33b2.identityToken);

  let v_d1b635 = await v_a1651b
    .prepare(
      `SELECT id, name, email, funnel_stage AS funnelStage, deletion_state, banned_until, deleted_at FROM users
        WHERE email = ? LIMIT 1`,
    )
    .bind(v_931bf0.email)
    .first<{ id: number; name: string | null; email: string; funnelStage: string; deletion_state: string; banned_until: string | null; deleted_at: string | null }>();

  if (v_d1b635 && v_d1b635.deletion_state !== "active") {
    await v_115660(v_a1651b, v_d1b635.id);
    const v_bc285e = await v_a1651b
      .prepare(
        `UPDATE users
            SET deletion_state = 'active',
                soft_deleted_at = NULL,
                deleted_at = NULL,
                failed_login_count = 0,
                locked_until = NULL,
                -- 2026-11-10: revive 시 consent 플래그 전부 리셋 (주석은 google.revive 참고).
                face_biometric_consent = 0,
                face_consent_at = NULL,
                face_consent_version = NULL,
                call_learning_consent = 0,
                call_learning_consent_at = NULL,
                location_consent = 0,
                location_consent_at = NULL,
                marketing_consent = 0,
                updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
          RETURNING id, name, email, funnel_stage AS funnelStage, deletion_state, banned_until, deleted_at`,
      )
      .bind(v_d1b635.id)
      .first<{ id: number; name: string | null; email: string; funnelStage: string; deletion_state: string; banned_until: string | null; deleted_at: string | null }>();
    if (v_bc285e) v_d1b635 = v_bc285e;
    await v_74defc(v_3f4e2e, {
      userId: v_d1b635.id,
      action: "auth.apple.revive",
      details: { sub: v_931bf0.sub },
    });
  }

  if (!v_d1b635) {

    const v_c4820c = crypto.randomUUID() + crypto.randomUUID();
    const v_df7439 = await v_1000e8(v_c4820c);
    const v_ef7664 =
      [v_4d33b2.fullName?.givenName, v_4d33b2.fullName?.familyName].filter(Boolean).join(" ") ||
      (v_931bf0.is_private_email ? "Apple User" : v_931bf0.email.split("@")[0]) ||
      "user";
    const v_81161e = await v_a1651b
      .prepare(

        `INSERT INTO users (name, email, password_hash, avatar_url)
         VALUES (?, ?, ?, NULL)
         RETURNING id, name, email, funnel_stage AS funnelStage, deletion_state, banned_until, deleted_at`,
      )
      .bind(v_ef7664, v_931bf0.email, v_df7439)
      .first<{ id: number; name: string | null; email: string; funnelStage: string; deletion_state: string; banned_until: string | null; deleted_at: string | null }>();
    if (!v_81161e) throw new v_3ebe58("INTERNAL_ERROR", "Failed to create user.");
    v_d1b635 = v_81161e;

    try {
      const v_6bd187 = await v_6e4cc8(v_3f4e2e.env, {
        email: v_931bf0.email,
        name: v_ef7664,
      });
      let v_9816e7 = null;
      let v_3ac92c = null;
      let v_0cd34d = null;
      if (v_6bd187.status === "created" && v_6bd187.member) {
        v_9816e7 = v_6bd187.member;
        v_3ac92c = v_6bd187.guid ?? null;
        v_0cd34d = v_6bd187.wallet ?? null;
      } else if (v_6bd187.status === "duplicate") {
        const v_534695 = await v_a0ec33(v_3f4e2e.env, v_931bf0.email);
        if (v_534695.found && v_534695.member) {
          v_9816e7 = v_534695.member;
          v_3ac92c = v_534695.guid ?? null;
          v_0cd34d = v_534695.wallet ?? null;
        }
      }
      if (v_9816e7) {
        await v_a1651b
          .prepare(`UPDATE users SET xrun_member_id = ?, xrun_guid = ?, xrun_wallet = ?, xrun_linked_at = CURRENT_TIMESTAMP WHERE id = ?`)
          .bind(v_9816e7, v_3ac92c, v_0cd34d, v_81161e.id)
          .run();

        if (v_6bd187.status === "duplicate") await v_8ec467(v_3f4e2e, v_81161e.id, v_9816e7);
      } else {

        console.warn(`[auth.apple.signup] xrun register failed user_id=${v_81161e.id}: ${v_6bd187.status} ${v_6bd187.reason ?? ""}`);
        await v_a1651b.prepare(`DELETE FROM users WHERE id = ?`).bind(v_81161e.id).run();
        throw new v_3ebe58("XRUN_REGISTRATION_FAILED", "XRUN 가입에 실패했어요. 잠시 후 다시 시도해 주세요.");
      }
    } catch (v_49263d) {
      if (v_49263d instanceof v_3ebe58) throw v_49263d;
      console.warn(`[auth.apple.signup] xrun register error user_id=${v_81161e.id}:`, (v_49263d as Error).message);
      await v_a1651b.prepare(`DELETE FROM users WHERE id = ?`).bind(v_81161e.id).run();
      throw new v_3ebe58("XRUN_REGISTRATION_FAILED", "XRUN 가입에 실패했어요. 잠시 후 다시 시도해 주세요.");
    }

    await v_74defc(v_3f4e2e, {
      userId: v_81161e.id,
      action: "auth.apple.signup",
      details: { sub: v_931bf0.sub, isPrivateEmail: v_931bf0.is_private_email },
    });

    try {
      await v_4960d7(v_3f4e2e, v_81161e.id);
    } catch (v_49263d) {
      console.error(`[SIGNUP_GRANT_FAIL] user_id=${v_81161e.id} err=${(v_49263d as Error).message}`);
    }
  } else {

    if (v_d1b635.deletion_state !== "active") {
      throw new v_3ebe58("ACCOUNT_DELETED", "이미 탈퇴한 계정이에요.");
    }
    if (v_d1b635.banned_until && v_e8cd3d(v_d1b635.banned_until) > Date.now()) {
      throw new v_3ebe58("ACCOUNT_SUSPENDED", v_d81306, {
        bannedUntil: v_d1b635.banned_until,
      });
    }

    await v_7b7f5b(v_3f4e2e, v_d1b635.id);
    await v_74defc(v_3f4e2e, {
      userId: v_d1b635.id,
      action: "auth.apple.login",
      details: { sub: v_931bf0.sub },
    });
  }

  if (v_4d33b2.deviceId && v_4d33b2.pushToken) {
    await v_a1651b
      .prepare(
        `UPDATE user_devices SET is_active = 0, updated_at = CURRENT_TIMESTAMP
           WHERE push_token = ? AND user_id != ? AND is_active = 1`,
      )
      .bind(v_4d33b2.pushToken, v_d1b635!.id)
      .run();
    await v_a1651b
      .prepare(
        `INSERT INTO user_devices (user_id, device_id, push_token, platform, last_active_at)
         VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
         ON CONFLICT(user_id, device_id) DO UPDATE SET
           push_token = excluded.push_token,
           platform   = excluded.platform,
           is_active  = 1,
           last_active_at = CURRENT_TIMESTAMP,
           updated_at = CURRENT_TIMESTAMP`,
      )
      .bind(v_d1b635!.id, v_4d33b2.deviceId, v_4d33b2.pushToken, v_4d33b2.platform ?? "ios")
      .run();
  }

  v_3f4e2e.executionCtx.waitUntil(v_f748f8(v_3f4e2e.env, v_d1b635!.id, v_d1b635!.email));

  const { accessToken: v_2ca7e0, refreshToken: v_dfaee3, accessExpiresIn: v_ff8c95 } = await v_8ab5ff(v_3f4e2e, v_d1b635!.id, v_4d33b2.deviceId);
  v_56035d(v_3f4e2e, v_dfaee3);

  return v_3f4e2e.json({
    accessToken: v_2ca7e0,
    refreshToken: v_dfaee3,
    accessExpiresIn: v_ff8c95,
    user: {
      id: v_d1b635!.id,
      name: v_d1b635!.name,
      email: v_d1b635!.email,
      funnelStage: v_d1b635!.funnelStage,
    },
  });
});

v_68f0aa.get("/referral/lookup", async (v_3f4e2e) => {
  const v_c99bd2 = String(v_3f4e2e.req.query("code") ?? "").trim();
  if (!v_c99bd2) throw new v_3ebe58("VALIDATION_FAILED", "code is required");
  const v_6d4ed3 = await v_499cc6(v_3f4e2e.env, v_c99bd2);
  if (!v_6d4ed3.exists) return v_3f4e2e.json({ exists: false });
  const v_f4e98d = (v_6d4ed3.firstname ?? "").trim();
  const v_0b292c = v_f4e98d ? v_f4e98d.slice(0, 1) + "*".repeat(Math.max(1, Math.min(v_f4e98d.length - 1, 4))) : null;
  return v_3f4e2e.json({ exists: true, name: v_0b292c });
});

v_68f0aa.post("/signup", async (v_3f4e2e) => {
  const v_4d33b2 = await v_4c95c2(v_3f4e2e, v_7b8b17);
  const v_a1651b = v_3f4e2e.env.DB;

  await v_f8ffae(v_a1651b, v_4d33b2.deviceId);

  const v_222361 = await v_2ffe8e(v_4d33b2.password, v_3f4e2e.env, { minHitsToReject: 100_000 });
  if (v_222361.breached) {
    throw new v_3ebe58(
      "VALIDATION_FAILED",
      `Password has appeared in public breaches (${v_222361.hits} hits). Choose another.`,
    );
  }

  const v_2fa46c = v_4d33b2.referralCode?.trim().toUpperCase() || undefined;
  if (v_2fa46c) {
    const v_6d4ed3 = await v_499cc6(v_3f4e2e.env, v_2fa46c);

    if (v_6d4ed3.reason === "format" || v_6d4ed3.reason === "not_found") {
      throw new v_3ebe58("VALIDATION_FAILED", "추천인 코드를 찾을 수 없어요. 다시 확인해 주세요.");
    }
  }

  if (v_4d33b2.googleIdToken) {
    const v_931bf0 = await v_a32f1d(v_3f4e2e.env, v_4d33b2.googleIdToken);
    if (v_931bf0.email !== v_4d33b2.email) {
      throw new v_3ebe58("VALIDATION_FAILED", "Email does not match Google ID token.");
    }
  } else if (v_4d33b2.appleIdentityToken) {

    const v_931bf0 = await v_bb3c56(v_3f4e2e.env, v_4d33b2.appleIdentityToken);
    if (v_931bf0.email !== v_4d33b2.email.trim().toLowerCase()) {
      throw new v_3ebe58("VALIDATION_FAILED", "Email does not match Apple ID token.");
    }
  } else {
    if (!v_4d33b2.verificationCode) {
      throw new v_3ebe58("OTP_REQUIRED", "verificationCode, googleIdToken, or appleIdentityToken is required.");
    }
    await v_656e8b(v_3f4e2e.env, v_4d33b2.email, v_4d33b2.verificationCode);
  }

  const v_692671 = v_85a555(v_4d33b2.birthDate);
  if (v_692671 < v_a2381d) {
    throw new v_3ebe58("UNDER_AGE", "만 14세 미만은 가입할 수 없습니다.");
  }

  const v_df7439 = await v_54846c(v_4d33b2.password);
  const v_849998 = v_4d33b2.phone
    ? v_85de88(v_4d33b2.phone, v_a8614b(v_3f4e2e.env.ALE_KEK), "user.phone")
    : null;
  const v_1f5d19 = v_85de88(
    String(v_692671),
    v_a8614b(v_3f4e2e.env.ALE_KEK),
    "user.age",
  );
  const v_63b1db = v_85de88(
    v_4d33b2.birthDate,
    v_a8614b(v_3f4e2e.env.ALE_KEK),
    "user.birth_date",
  );

  const v_3c8572 = await v_a1651b
    .prepare(`SELECT id, deletion_state, deleted_at FROM users WHERE email = ? LIMIT 1`)
    .bind(v_4d33b2.email)
    .first<{ id: number; deletion_state: string; deleted_at: string | null }>();
  const v_d47623 = !!v_3c8572 && (v_3c8572.deletion_state !== "active" || v_3c8572.deleted_at !== null);

  let v_81161e;

  if (v_3c8572 && !v_d47623) {

    throw new v_3ebe58("CONFLICT", "Email already registered.");
  }

  if (v_d47623) {

    await v_115660(v_a1651b, v_3c8572!.id);
    v_81161e = await v_a1651b
      .prepare(
        `UPDATE users
            SET name = ?, password_hash = ?, phone = ?, gender = ?, age = ?, age_enc = ?,
                birth_date_enc = ?,
                marketing_consent = ?, country = ?, mobile_code = ?, region = ?,
                deletion_state = 'active', soft_deleted_at = NULL, deleted_at = NULL,
                -- 2026-11-10: revive 시 consent 플래그 리셋 — face/call/location 는
                --   재가입 플로우가 다시 수집·동기화한다. marketing_consent 는 위 ? 로
                --   body 값이 덮어쓰므로 여기선 생략.
                face_biometric_consent = 0,
                face_consent_at = NULL,
                face_consent_version = NULL,
                call_learning_consent = 0,
                call_learning_consent_at = NULL,
                location_consent = 0,
                location_consent_at = NULL,
                failed_login_count = 0, locked_until = NULL, updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
          RETURNING id, name, email, funnel_stage, created_at`,
      )
      .bind(
        v_4d33b2.name,
        v_df7439,
        v_849998,
        v_4d33b2.gender ?? null,
        null,
        v_1f5d19,
        v_63b1db,
        v_4d33b2.marketingConsent ? 1 : 0,
        v_4d33b2.country ?? null,
        v_4d33b2.mobileCode ?? null,
        v_4d33b2.region ?? null,
        v_3c8572!.id,
      )
      .first();
  } else {

    try {
      v_81161e = await v_a1651b
        .prepare(
          `INSERT INTO users (name, email, password_hash, phone, gender, age, age_enc, birth_date_enc, marketing_consent, country, mobile_code, region, sso_consent_version, sso_consent_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
           RETURNING id, name, email, funnel_stage, created_at`,
        )
        .bind(
          v_4d33b2.name,
          v_4d33b2.email,
          v_df7439,
          v_849998,
          v_4d33b2.gender ?? null,
          null, 
          v_1f5d19,
          v_63b1db,
          v_4d33b2.marketingConsent ? 1 : 0,
          v_4d33b2.country ?? null,
          v_4d33b2.mobileCode ?? null,
          v_4d33b2.region ?? null,
          v_31fb59,
        )
        .first();
    } catch (v_49263d) {
      const v_badeaf = (v_49263d as Error).message ?? "";
      if (/UNIQUE constraint failed: users\.email/i.test(v_badeaf)) {
        throw new v_3ebe58("CONFLICT", "Email already registered.");
      }
      throw v_49263d;
    }
  }
  if (!v_81161e) throw new v_3ebe58("INTERNAL_ERROR", "Failed to create user.");
  const v_d44ae3 = Date.now();
  const v_b8fcdd = (v_81161e as { id: number }).id;

  const v_d94bcc = async () => {
    await v_a1651b
      .prepare(`DELETE FROM user_consent_log WHERE user_id = ? AND changed_at >= ?`)
      .bind(v_b8fcdd, v_d44ae3)
      .run();
    if (v_d47623) {
      await v_a1651b
        .prepare(
          `UPDATE users SET deletion_state = 'soft_deleted', soft_deleted_at = CURRENT_TIMESTAMP,
                  marketing_consent = 0, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?`,
        )
        .bind(v_b8fcdd)
        .run();
    } else {
      await v_a1651b.prepare(`DELETE FROM users WHERE id = ?`).bind(v_b8fcdd).run();
    }
  };

  if (v_4d33b2.marketingConsent) {
    await v_a1651b
      .prepare(
        `INSERT INTO user_consent_log (user_id, consent_type, state, terms_version, channel, changed_at)
         VALUES (?, 'marketing', 'granted', ?, 'signup', ?)`,
      )
      .bind((v_81161e as { id: number }).id, v_31fb59, Date.now())
      .run();
  }

  try {
    const v_3e6264 = [];
    for (const v_23805a of v_4d33b2.interests ?? []) {
      v_3e6264.push(
        v_a1651b
          .prepare(`INSERT OR IGNORE INTO user_interests (user_id, interest) VALUES (?, ?)`)
          .bind(v_81161e.id, v_23805a),
      );
    }

    if (v_4d33b2.deviceId && v_4d33b2.pushToken) {

      v_3e6264.push(
        v_a1651b
          .prepare(
            `UPDATE user_devices SET is_active = 0, updated_at = CURRENT_TIMESTAMP
               WHERE push_token = ? AND user_id != ? AND is_active = 1`,
          )
          .bind(v_4d33b2.pushToken, v_81161e.id),
      );
      v_3e6264.push(
        v_a1651b
          .prepare(
            `INSERT INTO user_devices (user_id, device_id, push_token, platform, last_active_at)
             VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
             ON CONFLICT(user_id, device_id) DO UPDATE SET
               push_token = excluded.push_token,
               platform   = excluded.platform,
               is_active  = 1,
               last_active_at = CURRENT_TIMESTAMP,
               updated_at = CURRENT_TIMESTAMP`,
          )
          .bind(v_81161e.id, v_4d33b2.deviceId, v_4d33b2.pushToken, v_4d33b2.platform ?? "web"),
      );
    }
    if (v_3e6264.length) await v_a1651b.batch(v_3e6264);
  } catch (v_49263d) {
    await v_d94bcc();
    throw v_49263d;
  }

  try {
    const v_6bd187 = await v_6e4cc8(v_3f4e2e.env, {
      email: v_4d33b2.email,
      name: v_4d33b2.name,
      password: v_4d33b2.password,
      phone: v_4d33b2.phone,
      gender: v_4d33b2.gender,
      age: v_692671,
      country: v_4d33b2.country,
      mobileCode: v_4d33b2.mobileCode,
      region: v_4d33b2.region,

      deviceId: v_4d33b2.deviceId,

    });
    let v_9816e7 = null;
    let v_3ac92c = null;
    let v_0cd34d = null;

    let v_06788e = "n/a";
    let v_2274f8;
    if (v_6bd187.status === "created" && v_6bd187.member) {
      v_9816e7 = v_6bd187.member;
      v_3ac92c = v_6bd187.guid ?? null;
      v_0cd34d = v_6bd187.wallet ?? null;
    } else if (v_6bd187.status === "duplicate") {

      const v_534695 = await v_a0ec33(v_3f4e2e.env, v_4d33b2.email);
      if (v_534695.found && v_534695.member) {
        v_06788e = "ok";
        v_9816e7 = v_534695.member;
        v_3ac92c = v_534695.guid ?? null;
        v_0cd34d = v_534695.wallet ?? null;
      } else {
        v_06788e = "miss";
        v_2274f8 = v_534695.reason;
      }
    }
    if (v_9816e7) {
      await v_3f4e2e.env.DB
        .prepare(`UPDATE users SET xrun_member_id = ?, xrun_guid = ?, xrun_wallet = ?, xrun_linked_at = CURRENT_TIMESTAMP WHERE id = ?`)
        .bind(v_9816e7, v_3ac92c, v_0cd34d, v_81161e.id)
        .run();

      v_3f4e2e.executionCtx.waitUntil(
        v_3326b4(v_3f4e2e.env, v_9816e7, { service: true, location: true, privacy: true })
          .then((v_cb35cb) => { if (!v_cb35cb.ok) console.warn(`[auth.signup] syncTermsToXrun failed: ${v_cb35cb.reason}`); }),
      );
    } else {

      const v_f086ba =
        v_6bd187.status === "duplicate" && v_06788e === "miss";
      const v_b052de =
        v_6bd187.reason ??
        (v_f086ba
          ? "회원가입 처리 중 오류가 발생했어요.\n잠시 후 다시 시도해주시고, 계속되면 지원팀(oth-staff@example.invalid)으로 문의해주세요."
          : "회원가입 처리 중 오류가 발생했어요.\n잠시 후 다시 시도해주세요.");
      console.warn(
        `[auth.signup] xrun register failed user_id=${v_81161e.id} email=${v_4d33b2.email} ` +
          `status=${v_6bd187.status} lookup=${v_06788e} ` +
          `xrunReason=${v_6bd187.reason ?? "<empty>"} lookupReason=${v_2274f8 ?? "<empty>"}`,
      );
      await v_d94bcc();
      throw new v_3ebe58("XRUN_REGISTRATION_FAILED", v_b052de);
    }
  } catch (v_49263d) {
    if (v_49263d instanceof v_3ebe58) throw v_49263d;
    const v_badeaf = (v_49263d as Error).message;
    console.warn(`[auth.signup] xrun register error user_id=${v_81161e.id}:`, v_badeaf);
    await v_d94bcc();
    throw new v_3ebe58("XRUN_REGISTRATION_FAILED", v_badeaf);
  }

  try {
    await v_4960d7(v_3f4e2e, v_81161e.id);
  } catch (v_49263d) {
    console.error(`[SIGNUP_GRANT_FAIL] user_id=${v_81161e.id} err=${(v_49263d as Error).message}`);
  }

  if (v_2fa46c) {
    try {
      const v_cb35cb = await v_7808c0(v_3f4e2e.env, v_81161e.id, v_2fa46c);
      console.log(`[auth.signup] referral user_id=${v_81161e.id} applied=${v_cb35cb.applied} reason=${v_cb35cb.reason ?? "-"} referrer=${v_cb35cb.referrerUserId ?? "-"}`);
    } catch (v_49263d) {
      console.error(`[SIGNUP_REFERRAL_FAIL] user_id=${v_81161e.id} err=${(v_49263d as Error).message}`);
    }
  }

  const { accessToken: v_2ca7e0, refreshToken: v_dfaee3, accessExpiresIn: v_ff8c95 } = await v_8ab5ff(
    v_3f4e2e,
    v_81161e.id,
    v_4d33b2.deviceId,
  );
  v_56035d(v_3f4e2e, v_dfaee3);

  await v_74defc(v_3f4e2e, { userId: v_81161e.id, action: "auth.signup" });

  return v_3f4e2e.json(
    {
      accessToken: v_2ca7e0,
      refreshToken: v_dfaee3,
      accessExpiresIn: v_ff8c95,
      user: {
        id: v_81161e.id,
        name: v_81161e.name,
        email: v_81161e.email,
        funnelStage: v_81161e.funnel_stage,
      },
    },
    201,
  );
});

const v_5460cc = v_1f4ea7.object({
  email: v_ae1ce0(),
  password: v_1f4ea7.string().min(1),
  deviceId: v_1f4ea7.string().min(1).max(200).optional(),
  pushToken: v_1f4ea7.string().min(1).max(500).optional(),
  platform: v_1f4ea7.enum(["ios", "android", "web"]).optional(),

  verificationCode: v_1f4ea7.string().regex(/^\d{6}$/).optional(),
});

const v_91027d = 5;
const v_584268 = 10;

v_68f0aa.post("/login", async (v_3f4e2e) => {
  const v_4d33b2 = await v_4c95c2(v_3f4e2e, v_5460cc);
  const v_a1651b = v_3f4e2e.env.DB;

  await v_f8ffae(v_a1651b, v_4d33b2.deviceId);

  let v_625c74 = await v_a1651b
    .prepare(
      `SELECT id, password_hash, failed_login_count, locked_until, deletion_state, banned_until, deleted_at
         FROM users WHERE email = ? LIMIT 1`,
    )
    .bind(v_4d33b2.email)
    .first<{
      id: number;
      password_hash: string;
      failed_login_count: number;
      locked_until: string | null;
      deletion_state: string;
      banned_until: string | null;
      deleted_at: string | null;
    }>();

  let v_1329db = false;

  const v_dd506d = await v_937e23(v_3f4e2e.env, v_4d33b2.email, v_4d33b2.password);
  const v_83248a =
    !v_dd506d.found &&
    v_dd506d.reason === "invalid credentials" &&
    (await v_a0ec33(v_3f4e2e.env, v_4d33b2.email)).found;
  const v_735a1e = !v_625c74 || v_625c74.deletion_state !== "active";
  if (v_735a1e) {

    if (!v_dd506d.found && !v_625c74) {
      const v_534695 = await v_a0ec33(v_3f4e2e.env, v_4d33b2.email);
      if (!v_534695.found && !v_534695.reason) {
        throw new v_3ebe58("NOT_FOUND", "가입된 계정이 없습니다.");
      }
    }
    if (v_dd506d.found && v_dd506d.member) {

      if (v_625c74) {

        await v_115660(v_a1651b, v_625c74.id);
        const v_3fc173 = await v_1000e8(v_4d33b2.password);
        const v_bc285e = await v_a1651b
          .prepare(
            `UPDATE users
                SET password_hash = ?,
                    deletion_state = 'active',
                    soft_deleted_at = NULL,
                    deleted_at = NULL,
                    failed_login_count = 0,
                    locked_until = NULL,
                    -- 2026-11-10: revive 시 consent 플래그 리셋 (주석은 google.revive 참고).
                    face_biometric_consent = 0,
                    face_consent_at = NULL,
                    face_consent_version = NULL,
                    call_learning_consent = 0,
                    call_learning_consent_at = NULL,
                    location_consent = 0,
                    location_consent_at = NULL,
                    marketing_consent = 0,
                    xrun_member_id = ?,
                    xrun_guid = ?,
                    xrun_wallet = ?,
                    xrun_linked_at = CURRENT_TIMESTAMP,
                    updated_at = CURRENT_TIMESTAMP
              WHERE id = ?
              RETURNING id, password_hash, failed_login_count, locked_until, deletion_state, banned_until, deleted_at`,
          )
          .bind(
            v_3fc173,
            v_dd506d.member,
            v_dd506d.guid ?? null,
            v_dd506d.wallet ?? null,
            v_625c74.id,
          )
          .first<{
            id: number;
            password_hash: string;
            failed_login_count: number;
            locked_until: string | null;
            deletion_state: string;
            banned_until: string | null;
            deleted_at: string | null;
          }>();
        if (!v_bc285e) throw new v_3ebe58("INTERNAL_ERROR", "Failed to revive user from xrun link.");
        v_625c74 = v_bc285e;
        v_1329db = true;
        await v_74defc(v_3f4e2e, { userId: v_625c74.id, action: "auth.login.xrun_revive" });
      } else {

        const v_3fc173 = await v_1000e8(v_4d33b2.password);
        const v_ef7664 = v_4d33b2.email.split("@")[0] || "user";
        const v_81161e = await v_a1651b
          .prepare(
            `INSERT INTO users (name, email, password_hash, xrun_member_id, xrun_guid, xrun_wallet, xrun_linked_at)
             VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
             RETURNING id, password_hash, failed_login_count, locked_until, deletion_state, banned_until, deleted_at`,
          )
          .bind(
            v_ef7664,
            v_4d33b2.email,
            v_3fc173,
            v_dd506d.member,
            v_dd506d.guid ?? null,
            v_dd506d.wallet ?? null,
          )
          .first<{
            id: number;
            password_hash: string;
            failed_login_count: number;
            locked_until: string | null;
            deletion_state: string;
            banned_until: string | null;
            deleted_at: string | null;
          }>();
        if (!v_81161e) throw new v_3ebe58("INTERNAL_ERROR", "Failed to create user from xrun link.");
        v_625c74 = v_81161e;
        v_1329db = true;
        try {
          await v_4960d7(v_3f4e2e, v_81161e.id);
        } catch (v_49263d) {
          console.error(`[AUTH/login.xrun_link] credit grant failed user_id=${v_81161e.id} err=${(v_49263d as Error).message}`);
        }
        await v_74defc(v_3f4e2e, { userId: v_81161e.id, action: "auth.login.xrun_link" });
      }
    }
  }

  if (v_1329db && v_625c74) {
    await v_a1651b
      .prepare(`UPDATE users SET sso_consent_version = ?, sso_consent_at = CURRENT_TIMESTAMP WHERE id = ?`)
      .bind(v_31fb59, v_625c74.id)
      .run();
    const v_d1a248 = await v_a1651b
      .prepare(`SELECT xrun_member_id FROM users WHERE id = ?`)
      .bind(v_625c74.id)
      .first<{ xrun_member_id: number | null }>();
    if (v_d1a248?.xrun_member_id) {
      v_3f4e2e.executionCtx.waitUntil(
        v_3326b4(v_3f4e2e.env, v_d1a248.xrun_member_id, { service: true, location: true, privacy: true })
          .then((v_cb35cb) => { if (!v_cb35cb.ok) console.warn(`[auth.login.xrun] syncTermsToXrun failed: ${v_cb35cb.reason}`); }),
      );
    }
  }

  const v_2d56e5 = v_625c74?.password_hash ?? (await v_1000e8("dummy-nonmatch-0000"));

  let v_9ef4e1 = false;
  if (v_625c74?.locked_until) {
    const v_604a0d = v_e8cd3d(v_625c74.locked_until);
    if (v_604a0d > Date.now()) {
      throw new v_3ebe58("ACCOUNT_LOCKED", "Account temporarily locked.");
    }
    v_9ef4e1 = true;
  }

  let v_3ed4c3;
  if (v_dd506d.found) {
    v_3ed4c3 = true;

    if (v_625c74 && !(await v_96aa7f(v_4d33b2.password, v_625c74.password_hash))) {
      await v_a1651b
        .prepare(`UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`)
        .bind(await v_1000e8(v_4d33b2.password), v_625c74.id)
        .run();
    }
  } else if (v_83248a) {
    v_3ed4c3 = false;
  } else {
    v_3ed4c3 = await v_96aa7f(v_4d33b2.password, v_2d56e5);
  }
  if (!v_625c74 || !v_3ed4c3) {
    let v_45fe0c = 0;
    let v_faa105 = false;
    if (v_625c74) {

      const v_d0940a = v_9ef4e1 ? 0 : v_625c74.failed_login_count ?? 0;
      v_45fe0c = v_d0940a + 1;
      v_faa105 = v_45fe0c >= v_91027d;
      const v_0a64d3 = v_faa105
        ? new Date(Date.now() + v_584268 * 60_000).toISOString()
        : null;
      await v_a1651b
        .prepare(
          `UPDATE users SET failed_login_count = ?, locked_until = ? WHERE id = ?`,
        )
        .bind(v_45fe0c, v_0a64d3, v_625c74.id)
        .run();
    }

    if (v_faa105) {
      throw new v_3ebe58("ACCOUNT_LOCKED", "Account temporarily locked.", {
        attempts: v_45fe0c,
        maxAttempts: v_91027d,
        lockMinutes: v_584268,
      });
    }
    throw new v_3ebe58("UNAUTHENTICATED", "Invalid credentials.", {
      attempts: v_45fe0c, 
      maxAttempts: v_91027d,
    });
  }

  if (v_625c74.deletion_state !== "active") {
    throw new v_3ebe58("ACCOUNT_DELETED", "이미 탈퇴한 계정이에요.");
  }

  if (v_625c74.banned_until && v_e8cd3d(v_625c74.banned_until) > Date.now()) {
    throw new v_3ebe58("ACCOUNT_SUSPENDED", v_d81306, {
      bannedUntil: v_625c74.banned_until,
    });
  }

  await v_7b7f5b(v_3f4e2e, v_625c74.id);

  await v_a1651b
    .prepare(
      `UPDATE users SET failed_login_count = 0, locked_until = NULL, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
    )
    .bind(v_625c74.id)
    .run();

  if (v_4d33b2.deviceId && v_4d33b2.pushToken) {
    await v_a1651b
      .prepare(
        `UPDATE user_devices SET is_active = 0, updated_at = CURRENT_TIMESTAMP
           WHERE push_token = ? AND user_id != ? AND is_active = 1`,
      )
      .bind(v_4d33b2.pushToken, v_625c74.id)
      .run();
    await v_a1651b
      .prepare(
        `INSERT INTO user_devices (user_id, device_id, push_token, platform, last_active_at)
         VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
         ON CONFLICT(user_id, device_id) DO UPDATE SET
           push_token = excluded.push_token,
           platform   = excluded.platform,
           is_active  = 1,
           last_active_at = CURRENT_TIMESTAMP,
           updated_at = CURRENT_TIMESTAMP`,
      )
      .bind(v_625c74.id, v_4d33b2.deviceId, v_4d33b2.pushToken, v_4d33b2.platform ?? "web")
      .run();
  }

  v_3f4e2e.executionCtx.waitUntil(v_f748f8(v_3f4e2e.env, v_625c74.id, v_4d33b2.email));

  const { accessToken: v_2ca7e0, refreshToken: v_dfaee3, accessExpiresIn: v_ff8c95 } = await v_8ab5ff(v_3f4e2e, v_625c74.id, v_4d33b2.deviceId);
  v_56035d(v_3f4e2e, v_dfaee3);

  await v_74defc(v_3f4e2e, { userId: v_625c74.id, action: v_1329db ? "auth.login.xrun_link.session" : "auth.login" });

  return v_3f4e2e.json({ accessToken: v_2ca7e0, refreshToken: v_dfaee3, accessExpiresIn: v_ff8c95, linkedFromXrun: v_1329db });
});

const v_09495f = v_1f4ea7.object({
  reactivateToken: v_1f4ea7.string().min(20),
  deviceId: v_1f4ea7.string().min(1).max(200).optional(),
});
v_68f0aa.post("/reactivate", async (v_3f4e2e) => {
  const v_4d33b2 = await v_4c95c2(v_3f4e2e, v_09495f);
  const v_43e90c = await v_94117c(v_3f4e2e.env, v_4d33b2.reactivateToken);
  const { accessToken: v_2ca7e0, refreshToken: v_dfaee3, accessExpiresIn: v_ff8c95 } = await v_8ab5ff(v_3f4e2e, v_43e90c, v_4d33b2.deviceId);
  v_56035d(v_3f4e2e, v_dfaee3);
  await v_74defc(v_3f4e2e, { userId: v_43e90c, action: "account.reactivate" });
  return v_3f4e2e.json({ accessToken: v_2ca7e0, refreshToken: v_dfaee3, accessExpiresIn: v_ff8c95 });
});

v_68f0aa.post("/refresh", async (v_3f4e2e) => {
  const v_1a1b9b = v_bde6da(v_3f4e2e);
  if (!v_1a1b9b) throw new v_3ebe58("UNAUTHENTICATED", "No refresh cookie.");
  const v_7c0f0d = await v_27b603(v_3f4e2e, v_1a1b9b);
  v_56035d(v_3f4e2e, v_7c0f0d.refreshToken);
  return v_3f4e2e.json({ accessToken: v_7c0f0d.accessToken, accessExpiresIn: v_7c0f0d.accessExpiresIn });
});

const v_aaa2fc = v_1f4ea7.object({
  refreshToken: v_1f4ea7.string().min(20),
});

v_68f0aa.post("/refresh/token", async (v_3f4e2e) => {
  const v_4d33b2 = await v_4c95c2(v_3f4e2e, v_aaa2fc);
  const v_7c0f0d = await v_27b603(v_3f4e2e, v_4d33b2.refreshToken);

  v_56035d(v_3f4e2e, v_7c0f0d.refreshToken);
  return v_3f4e2e.json({
    accessToken: v_7c0f0d.accessToken,
    refreshToken: v_7c0f0d.refreshToken,
    accessExpiresIn: v_7c0f0d.accessExpiresIn,
  });
});

const v_9088d8 = v_1f4ea7.object({
  refreshToken: v_1f4ea7.string().min(20).optional(),
});

v_68f0aa.post("/logout", v_6690d9, async (v_3f4e2e) => {

  let v_c6edfc;
  try {
    const v_8decf8 = await v_4c95c2(v_3f4e2e, v_9088d8);
    v_c6edfc = v_8decf8.refreshToken;
  } catch {

  }
  const v_98343d = v_bde6da(v_3f4e2e);
  if (v_c6edfc) await v_e1c29b(v_3f4e2e, v_c6edfc);
  if (v_98343d) await v_e1c29b(v_3f4e2e, v_98343d);
  v_91a253(v_3f4e2e);

  const v_43e90c = v_3f4e2e.get("userId");
  const v_929b58 = v_3f4e2e.req.header("X-Device-Id");
  if (v_43e90c && v_929b58) {
    await v_3f4e2e.env.DB
      .prepare(
        `UPDATE user_devices SET is_active = 0, updated_at = CURRENT_TIMESTAMP
           WHERE user_id = ? AND device_id = ?`,
      )
      .bind(v_43e90c, v_929b58)
      .run();
  }
  if (v_43e90c) await v_74defc(v_3f4e2e, { userId: v_43e90c, action: "auth.logout" });
  return v_3f4e2e.json({ ok: true });
});

v_68f0aa.post("/password/request-reset", async (v_3f4e2e) => {
  const v_4d33b2 = await v_4c95c2(v_3f4e2e, v_192e7b);
  const v_e0c7e8 = v_4d33b2.email.trim().toLowerCase();

  const v_c67510 = await v_3f4e2e.env.DB
    .prepare(`SELECT id FROM users WHERE email = ? AND deleted_at IS NULL`)
    .bind(v_e0c7e8)
    .first<{ id: number }>();
  let v_adedee = !!v_c67510;
  if (!v_adedee) {
    const v_534695 = await v_a0ec33(v_3f4e2e.env, v_e0c7e8);
    v_adedee = v_534695.found;
  }
  if (!v_adedee) {
    throw new v_3ebe58("NOT_FOUND", "가입된 이메일이 아닙니다.");
  }

  await v_c272bc(v_3f4e2e.env, v_e0c7e8, v_3f4e2e.req.header("CF-Connecting-IP"));
  return v_3f4e2e.json({ ok: true, expiresInSec: v_09cc91 });
});

const v_18702b = v_1f4ea7.object({
  email: v_ae1ce0(),
  verificationCode: v_1f4ea7.string().regex(/^\d{6}$/),

  newPassword: v_1f4ea7
    .string()
    .min(7)
    .max(200)
    .regex(/[a-z]/, "must contain a lowercase letter")
    .regex(/[A-Z]/, "must contain an uppercase letter")
    .regex(/\d/, "must contain a digit"),
});
v_68f0aa.post("/password/reset", async (v_3f4e2e) => {
  const v_4d33b2 = await v_4c95c2(v_3f4e2e, v_18702b);
  const v_bb4bfd = v_4d33b2.email.trim().toLowerCase();

  await v_656e8b(v_3f4e2e.env, v_bb4bfd, v_4d33b2.verificationCode, "password_reset");

  const v_d1b635 = await v_3f4e2e.env.DB
    .prepare(`SELECT id FROM users WHERE email = ? AND deleted_at IS NULL`)
    .bind(v_bb4bfd)
    .first<{ id: number }>();

  const v_29f7c7 = await v_77a220(v_3f4e2e.env, v_bb4bfd, v_4d33b2.newPassword);
  if (!v_29f7c7.ok && !(v_29f7c7.notFound && v_d1b635)) {
    console.warn(`[auth.password.reset] xrun pin reset failed: ${v_29f7c7.notFound ? "not found" : v_29f7c7.reason}`);
    if (v_29f7c7.notFound) throw new v_3ebe58("NOT_FOUND", "가입된 이메일이 아닙니다.");
    throw new v_3ebe58("UPSTREAM_FAILURE", "비밀번호를 변경하지 못했어요. 잠시 후 다시 시도해 주세요.");
  }

  if (v_d1b635) {
    const v_df7439 = await v_54846c(v_4d33b2.newPassword);
    await v_3f4e2e.env.DB
      .prepare(
        `UPDATE users
            SET password_hash = ?,
                failed_login_count = 0,
                locked_until = NULL,
                updated_at = CURRENT_TIMESTAMP
          WHERE id = ?`,
      )
      .bind(v_df7439, v_d1b635.id)
      .run();
    await v_74defc(v_3f4e2e, { userId: v_d1b635.id, action: "auth.password.reset" });
  }
  return v_3f4e2e.json({ ok: true });
});

async function v_573853(
  env: v_273a0c,
  v_bb4bfd,
): Promise<{ member: number; guid: string | null; wallet: string | null } | null> {
  const v_715f8e = await v_c9c489.DB
    .prepare(`SELECT id FROM users WHERE email = ? LIMIT 1`)
    .bind(v_bb4bfd)
    .first<{ id: number }>();
  if (v_715f8e) return null;
  const v_534695 = await v_a0ec33(v_c9c489, v_bb4bfd);
  if (!v_534695.found || !v_534695.member) return null;
  return { member: v_534695.member, guid: v_534695.guid ?? null, wallet: v_534695.wallet ?? null };
}

v_68f0aa.post("/email/login-code", async (v_3f4e2e) => {
  const v_4d33b2 = await v_4c95c2(v_3f4e2e, v_192e7b);
  const v_bb4bfd = v_4d33b2.email.trim().toLowerCase();
  const v_d1b635 = await v_3f4e2e.env.DB
    .prepare(`SELECT id, deletion_state FROM users WHERE email = ? AND deleted_at IS NULL`)
    .bind(v_bb4bfd)
    .first<{ id: number; deletion_state: string }>();
  if (v_d1b635 && v_d1b635.deletion_state === "active") {
    await v_b78f7e(v_3f4e2e.env, v_4d33b2.email, "login", v_3f4e2e.req.header("CF-Connecting-IP"));
  } else if (!v_d1b635 && (await v_573853(v_3f4e2e.env, v_bb4bfd))) {
    await v_b78f7e(v_3f4e2e.env, v_4d33b2.email, "login", v_3f4e2e.req.header("CF-Connecting-IP"));
  }
  return v_3f4e2e.json({ ok: true, expiresInSec: v_09cc91 });
});

const v_a3bb20 = v_1f4ea7.object({
  email: v_ae1ce0(),
  verificationCode: v_1f4ea7.string().regex(/^\d{6}$/),
  deviceId: v_1f4ea7.string().max(200).optional(),
  pushToken: v_1f4ea7.string().max(500).optional(),
  platform: v_1f4ea7.enum(["ios", "android", "web"]).optional(),
});
v_68f0aa.post("/email/login", async (v_3f4e2e) => {
  const v_4d33b2 = await v_4c95c2(v_3f4e2e, v_a3bb20);
  const v_bb4bfd = v_4d33b2.email.trim().toLowerCase();

  await v_f8ffae(v_3f4e2e.env.DB, v_4d33b2.deviceId);

  await v_656e8b(v_3f4e2e.env, v_4d33b2.email, v_4d33b2.verificationCode);

  let v_625c74 = await v_3f4e2e.env.DB
    .prepare(`SELECT id, deletion_state, banned_until FROM users WHERE email = ? AND deleted_at IS NULL LIMIT 1`)
    .bind(v_bb4bfd)
    .first<{ id: number; deletion_state: string; banned_until: string | null }>();

  let v_1329db = false;
  if (!v_625c74) {
    const v_fac65e = await v_573853(v_3f4e2e.env, v_bb4bfd);
    if (!v_fac65e) throw new v_3ebe58("NOT_FOUND", "가입된 이메일이 아닙니다.");
    const v_c4820c = Array.from(crypto.getRandomValues(new Uint8Array(32)), (v_148ff6) =>
      v_148ff6.toString(16).padStart(2, "0"),
    ).join("");
    const v_81161e = await v_3f4e2e.env.DB
      .prepare(
        `INSERT INTO users (name, email, password_hash, xrun_member_id, xrun_guid, xrun_wallet, xrun_linked_at,
                            sso_consent_version, sso_consent_at)
         VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, ?, CURRENT_TIMESTAMP)
         RETURNING id, deletion_state, banned_until`,
      )
      .bind(
        v_bb4bfd.split("@")[0] || "user",
        v_bb4bfd,
        await v_1000e8(v_c4820c),
        v_fac65e.member,
        v_fac65e.guid,
        v_fac65e.wallet,
        v_31fb59,
      )
      .first<{ id: number; deletion_state: string; banned_until: string | null }>();
    if (!v_81161e) throw new v_3ebe58("INTERNAL_ERROR", "Failed to create user from xrun link.");
    v_625c74 = v_81161e;
    v_1329db = true;
    try {
      await v_4960d7(v_3f4e2e, v_81161e.id);
    } catch (v_49263d) {
      console.error(`[AUTH/email.login.xrun_link] credit grant failed user_id=${v_81161e.id} err=${(v_49263d as Error).message}`);
    }

    v_3f4e2e.executionCtx.waitUntil(
      v_3326b4(v_3f4e2e.env, v_fac65e.member, { service: true, location: true, privacy: true })
        .then((v_cb35cb) => { if (!v_cb35cb.ok) console.warn(`[auth.email.login.xrun] syncTermsToXrun failed: ${v_cb35cb.reason}`); }),
    );
    await v_74defc(v_3f4e2e, { userId: v_81161e.id, action: "auth.login.xrun_link" });
  }
  if (v_625c74.deletion_state !== "active") {
    throw new v_3ebe58("ACCOUNT_DELETED", "이미 탈퇴한 계정이에요.");
  }
  if (v_625c74.banned_until && v_e8cd3d(v_625c74.banned_until) > Date.now()) {
    throw new v_3ebe58("ACCOUNT_SUSPENDED", v_d81306, {
      bannedUntil: v_625c74.banned_until,
    });
  }

  await v_7b7f5b(v_3f4e2e, v_625c74.id);

  if (v_4d33b2.deviceId && v_4d33b2.pushToken) {
    await v_3f4e2e.env.DB
      .prepare(
        `UPDATE user_devices SET is_active = 0, updated_at = CURRENT_TIMESTAMP
           WHERE push_token = ? AND user_id != ? AND is_active = 1`,
      )
      .bind(v_4d33b2.pushToken, v_625c74.id)
      .run();
    await v_3f4e2e.env.DB
      .prepare(
        `INSERT INTO user_devices (user_id, device_id, push_token, platform, last_active_at)
         VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
         ON CONFLICT(user_id, device_id) DO UPDATE SET
           push_token = excluded.push_token,
           platform   = excluded.platform,
           is_active  = 1,
           last_active_at = CURRENT_TIMESTAMP,
           updated_at = CURRENT_TIMESTAMP`,
      )
      .bind(v_625c74.id, v_4d33b2.deviceId, v_4d33b2.pushToken, v_4d33b2.platform ?? "web")
      .run();
  }

  await v_3f4e2e.env.DB
    .prepare(
      `UPDATE users SET failed_login_count = 0, locked_until = NULL, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
    )
    .bind(v_625c74.id)
    .run();

  v_3f4e2e.executionCtx.waitUntil(v_f748f8(v_3f4e2e.env, v_625c74.id, v_4d33b2.email));

  const { accessToken: v_2ca7e0, refreshToken: v_dfaee3, accessExpiresIn: v_ff8c95 } = await v_8ab5ff(v_3f4e2e, v_625c74.id, v_4d33b2.deviceId);
  v_56035d(v_3f4e2e, v_dfaee3);
  await v_74defc(v_3f4e2e, { userId: v_625c74.id, action: "auth.login.otp" });
  return v_3f4e2e.json({ accessToken: v_2ca7e0, refreshToken: v_dfaee3, accessExpiresIn: v_ff8c95, linkedFromXrun: v_1329db });
});
