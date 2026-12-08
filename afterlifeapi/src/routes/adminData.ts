

import { v_b7c41b } from "zmui";
import type { v_de0a25 } from "../lib/env";
import { v_c0a297 } from "../middleware/auth";
import { v_137694, v_a8614b } from "../lib/ale";
import { v_e44d97 } from "../lib/kekProvider";
import { v_080d61 } from "../lib/penaltyExpiry";
import { v_299864 } from "../lib/xrunAdminIdentity";
import { v_c60c30 } from "../lib/penaltyLog";

export const v_133c2c = new v_b7c41b<v_de0a25>();

v_133c2c.use("*", v_c0a297);

v_133c2c.get("/oth-path", async (v_3f4e2e) => {
  const v_2b6257 = (
    await v_3f4e2e.env.DB.prepare(
      `SELECT u.id, u.name, u.email, u.gender, u.age, u.age_enc, u.credits,
              u.funnel_stage      AS funnelStage,
              u.marketing_consent AS marketingConsent,
              u.xrun_member_id    AS xrunMemberId,
              u.xrun_guid         AS xrunGuid,
              u.xrun_wallet       AS xrunWallet,
              u.xrun_linked_at    AS xrunLinkedAt,
              u.deletion_state    AS deletionState,
              u.soft_deleted_at   AS softDeletedAt,
              u.deleted_at        AS deletedAt,
              u.created_at        AS createdAt,
              (SELECT GROUP_CONCAT(interest, ', ')
                 FROM user_interests WHERE user_id = u.id) AS interests
         FROM users u
        ORDER BY (u.id < 100000) DESC, u.id DESC
        LIMIT 200`,
    ).all<{ id: number; age: number | null; age_enc: string | null; [k: string]: unknown }>()
  ).results;

  const v_d205b7 = v_a8614b(v_3f4e2e.env.ALE_KEK);
  let v3Provider: Awaited<ReturnType<typeof v_e44d97>> | undefined;
  try {
    v_67b8fb = await v_e44d97(v_3f4e2e);
  } catch {
    v_67b8fb = undefined;
  }

  const v_db9be1 = v_3f4e2e.get("adminUserId");
  const v_18b8bf = await Promise.all(
    v_2b6257.map(async (v_3ac7e7) => {
      let v_2694bd = v_3ac7e7.age;
      if (v_3ac7e7.age_enc) {
        try {
          const v_eef514 = await v_137694(v_3ac7e7.age_enc, {
            db: v_3f4e2e.env.DB,
            hkdfContext: "user.age",
            legacyProvider: v_d205b7,
            v3Provider: v_67b8fb,
            actor: { type: "admin", id: v_db9be1 ?? "unknown" },
            auditSecret: v_3f4e2e.env.AUDIT_SECRET,
            lazyMigrateEnabled: false,
            hint: { key: "users.age_enc", resourceId: v_3ac7e7.id },
          });
          const v_f4e98d = Number(v_eef514);
          v_2694bd = Number.isFinite(v_f4e98d) ? v_f4e98d : null;
        } catch {

        }
      }
      const { age_enc: v_b36aa2, ...v_83bbcd } = v_3ac7e7;
      void v_b36aa2;
      return { ...v_83bbcd, age: v_2694bd };
    }),
  );
  return v_3f4e2e.json(v_18b8bf);
});

v_133c2c.get("/oth-path", async (v_3f4e2e) => {
  const v_389afb = Number(v_3f4e2e.req.param("id"));
  const v_3ac7e7 = await v_3f4e2e.env.DB.prepare(
    `SELECT id, name, email, gender, age, credits,
            funnel_stage AS funnelStage, created_at AS createdAt
       FROM users WHERE id = ?`,
  )
    .bind(v_389afb)
    .first();
  if (!v_3ac7e7) return v_3f4e2e.json({ error: "not_found" }, 404);
  return v_3f4e2e.json(v_3ac7e7);
});

v_133c2c.get("/oth-path", async (v_3f4e2e) => {

  const v_f71b56 = new URL(v_3f4e2e.req.url);
  const v_818579 = v_f71b56.searchParams.get("visibility") ?? "";
  const v_9d030b = v_f71b56.searchParams.get("deletionState") ?? "";

  const v_c21509 = v_f71b56.searchParams.get("suspended");

  const v_7a71ee = v_f71b56.searchParams.get("is_system");
  const v_e42ef7 = Number(v_f71b56.searchParams.get("minReports") ?? 0);

  const v_7ece12 = v_f71b56.searchParams.get("trainingStatus") ?? "";
  const v_a0c32e = v_f71b56.searchParams.get("hasReports") ?? "";
  const v_8378ac = v_f71b56.searchParams.get("withStats") === "1";
  const v_ab6401 = (v_f71b56.searchParams.get("q") ?? "").trim();
  const v_3bbadf = Math.max(0, Number(v_f71b56.searchParams.get("offset") ?? 0));
  const v_02be30 = Math.max(1, Math.min(200, Number(v_f71b56.searchParams.get("limit") ?? 20)));

  const v_abcc8d = ["1=1"];
  const v_925171 = [];

  if (v_818579) {
    v_abcc8d.push("c.visibility = ?");
    v_925171.push(v_818579);
  }
  if (v_9d030b) {
    v_abcc8d.push("c.deletion_state = ?");
    v_925171.push(v_9d030b);
  } else {

    v_abcc8d.push("c.deletion_state = 'active'");
  }
  if (v_c21509 === "1") {
    v_abcc8d.push("c.admin_suspended_at IS NOT NULL");
  } else if (v_c21509 === "0") {
    v_abcc8d.push("c.admin_suspended_at IS NULL");
  }
  if (v_7a71ee === "1") {
    v_abcc8d.push("c.is_system = 1");
  } else if (v_7a71ee === "0") {
    v_abcc8d.push("c.is_system = 0");
  }
  if (v_ab6401) {

    const v_ae8a0a = /^\d+$/.test(v_ab6401) ? Number(v_ab6401) : -1;
    v_abcc8d.push(`(
      c.id = ? OR c.name LIKE ? OR c.username LIKE ? OR
      COALESCE(u.name,'') LIKE ? OR COALESCE(u.email,'') LIKE ?
    )`);
    const v_07022a = `%${v_ab6401}%`;
    v_925171.push(v_ae8a0a, v_07022a, v_07022a, v_07022a, v_07022a);
  }
  if (v_7ece12) {
    v_abcc8d.push("c.training_status = ?");
    v_925171.push(v_7ece12);
  }
  if (v_a0c32e === "1" || v_a0c32e === "0") {
    v_abcc8d.push(`${v_a0c32e === "1" ? "" : "NOT "}EXISTS (SELECT 1 FROM clone_reports cr WHERE cr.clone_id = c.id AND cr.status != 'dismissed')`);
  }

  if (v_e42ef7 > 0) {
    v_abcc8d.push(`
      (SELECT COUNT(*) FROM clone_reports cr WHERE cr.clone_id = c.id AND cr.status = 'open') >= ?
    `);
    v_925171.push(v_e42ef7);
  }
  const v_8b4d7e = v_abcc8d.join(" AND ");

  const v_0dab8e = await v_3f4e2e.env.DB
    .prepare(
      `SELECT COUNT(*) AS cnt
         FROM clones c
         LEFT JOIN users u ON u.id = c.owner_id
        WHERE ${v_8b4d7e}`,
    )
    .bind(...v_925171)
    .first<{ cnt: number }>();

  const v_18b8bf = (
    await v_3f4e2e.env.DB.prepare(
      `SELECT c.id, c.name, c.username, c.avatar_url AS avatarUrl,
              c.face_center_y AS faceCenterY,
              c.clone_type AS cloneType, c.visibility,
              c.training_status AS trainingStatus,
              c.owner_id AS ownerId,
              u.name AS ownerName,
              u.xrun_member_id AS ownerXrunMemberId,
              c.created_at AS createdAt,
              c.deletion_state AS deletionState,
              c.soft_deleted_at AS softDeletedAt,
              c.deleted_at AS deletedAt,
              c.admin_suspended_at AS adminSuspendedAt,
              c.admin_suspend_reason AS adminSuspendReason,
              (SELECT COUNT(*) FROM clone_reports cr
                WHERE cr.clone_id = c.id AND cr.status = 'reviewed') AS reportCount,
              (SELECT COUNT(*) FROM clone_reports cr
                WHERE cr.clone_id = c.id AND cr.status != 'dismissed') AS totalReportCount,
              (SELECT COUNT(*) FROM clone_reports cr
                WHERE cr.clone_id = c.id AND cr.status = 'open') AS openReportCount,
              (SELECT COUNT(*) FROM feed_comments fcc
                 JOIN feeds f ON f.id = fcc.feed_id
                WHERE f.clone_id = c.id
                  AND fcc.id NOT IN (SELECT comment_id FROM comment_reports WHERE status IN ('reviewed','actioned'))
                  AND (fcc.parent_comment_id IS NULL OR fcc.parent_comment_id NOT IN (SELECT comment_id FROM comment_reports WHERE status IN ('reviewed','actioned')))) AS commentCount,
              (SELECT COUNT(*) FROM feed_likes fl
                 JOIN feeds f ON f.id = fl.feed_id
                WHERE f.clone_id = c.id) AS likeCount,
              (SELECT COUNT(*) FROM clone_follows cf
                WHERE cf.clone_id = c.id) AS followerCount,
              (SELECT COUNT(*) FROM user_clone_interactions uci
                WHERE uci.clone_id = c.id) AS interactionCount
         FROM clones c
         LEFT JOIN users u ON u.id = c.owner_id
        WHERE ${v_8b4d7e}
        ORDER BY c.id DESC
        LIMIT ? OFFSET ?`,
    )
      .bind(...v_925171, v_02be30, v_3bbadf)
      .all()
  ).results;

  const v_62676b = v_8378ac
    ? await v_3f4e2e.env.DB
        .prepare(
          `SELECT COUNT(*) AS total,
                  SUM(CASE WHEN c.deletion_state = 'active' THEN 1 ELSE 0 END) AS active,
                  SUM(CASE WHEN c.deletion_state = 'soft_deleted' THEN 1 ELSE 0 END) AS inactive,
                  SUM(CASE WHEN c.deletion_state = 'active' AND c.training_status = 'pending' THEN 1 ELSE 0 END) AS trainingPending,
                  SUM(CASE WHEN EXISTS (SELECT 1 FROM clone_reports cr WHERE cr.clone_id = c.id AND cr.status != 'dismissed') THEN 1 ELSE 0 END) AS reported
             FROM clones c
            WHERE c.deletion_state IN ('active', 'soft_deleted')`,
        )
        .first<{ total: number; active: number | null; inactive: number | null; trainingPending: number | null; reported: number | null }>()
    : null;

  return v_3f4e2e.json({
    items: v_18b8bf,
    total: v_0dab8e?.cnt ?? 0,
    offset: v_3bbadf,
    limit: v_02be30,
    ...(v_62676b
      ? {
          stats: {
            total: v_62676b.total ?? 0,
            active: v_62676b.active ?? 0,
            inactive: v_62676b.inactive ?? 0,
            trainingPending: v_62676b.trainingPending ?? 0,
            reported: v_62676b.reported ?? 0,
          },
        }
      : {}),
  });
});

v_133c2c.get("/oth-path", async (v_3f4e2e) => {
  const v_389afb = Number(v_3f4e2e.req.param("id"));
  const v_3ac7e7 = await v_3f4e2e.env.DB.prepare(
    `SELECT c.id, c.name, c.username, c.description,
            c.avatar_url AS avatarUrl,
            c.face_center_y AS faceCenterY,
            c.clone_type AS cloneType, c.visibility,
            c.training_status AS trainingStatus,
            c.owner_id AS ownerId, u.name AS ownerName,
            c.created_at AS createdAt
       FROM clones c
       LEFT JOIN users u ON u.id = c.owner_id
      WHERE c.id = ?`,
  )
    .bind(v_389afb)
    .first();
  if (!v_3ac7e7) return v_3f4e2e.json({ error: "not_found" }, 404);
  return v_3f4e2e.json(v_3ac7e7);
});

v_133c2c.get("/oth-path", async (v_3f4e2e) => {
  const v_389afb = Number(v_3f4e2e.req.param("id"));
  const v_eb25ce = await v_3f4e2e.env.DB.prepare(
    `SELECT c.id, c.name, c.username, c.description,
            c.avatar_url AS avatarUrl,
            c.face_center_y AS faceCenterY,
            c.clone_type AS cloneType, c.visibility,
            c.training_status AS trainingStatus,
            c.owner_id AS ownerId, u.name AS ownerName,
            c.l1_profile AS l1Profile, c.l2_profile AS l2Profile,
            c.created_at AS createdAt,
            c.deletion_state AS deletionState,
            c.soft_deleted_at AS softDeletedAt,
            c.admin_suspended_at AS adminSuspendedAt,
            c.admin_suspend_reason AS adminSuspendReason
       FROM clones c
       LEFT JOIN users u ON u.id = c.owner_id
      WHERE c.id = ?`,
  )
    .bind(v_389afb)
    .first<Record<string, unknown>>();
  if (!v_eb25ce) return v_3f4e2e.json({ error: "not_found" }, 404);

  const v_b99095 = (
    await v_3f4e2e.env.DB.prepare(
      `SELECT s.id, s.clone_id AS cloneId, s.owner_id AS ownerId,
              s.target_user_id AS targetUserId, s.invite_email AS inviteEmail,
              s.relation, s.role, s.status,
              u.name AS targetUserName,
              s.created_at AS createdAt
         FROM clone_shares s
         LEFT JOIN users u ON u.id = s.target_user_id
        WHERE s.clone_id = ?
        ORDER BY s.id ASC`,
    )
      .bind(v_389afb)
      .all()
  ).results;

  const v_823f08 = await v_3f4e2e.env.DB.prepare(
    `SELECT COUNT(*) AS n FROM follows WHERE clone_id = ?`,
  )
    .bind(v_389afb)
    .first<{ n: number }>();

  const v_fa56e0 = await v_3f4e2e.env.DB.prepare(
    `SELECT COUNT(*) AS n FROM messages WHERE clone_id = ?`,
  )
    .bind(v_389afb)
    .first<{ n: number }>();

  function v_051fd1(v_81e2ef) {
    if (typeof v_81e2ef !== "string") return v_81e2ef ?? null;
    try {
      return JSON.parse(v_81e2ef);
    } catch {
      return v_81e2ef;
    }
  }
  const v_020b4b = v_051fd1(v_eb25ce.l1Profile);
  const v_1af19b = v_051fd1(v_eb25ce.l2Profile);

  return v_3f4e2e.json({
    clone: { ...v_eb25ce, l1Profile: v_020b4b, l2Profile: v_1af19b },
    shares: v_b99095,
    stats: {
      followers: v_823f08?.n ?? 0,
      messages: v_fa56e0?.n ?? 0,
    },
  });
});

v_133c2c.get("/oth-path", async (v_3f4e2e) => {
  const v_389afb = Number(v_3f4e2e.req.param("id"));
  const v_eb25ce = await v_3f4e2e.env.DB.prepare(
    `SELECT c.id, c.name, c.clone_type AS cloneType,
            c.owner_id AS ownerId, u.name AS ownerName
       FROM clones c
       LEFT JOIN users u ON u.id = c.owner_id
      WHERE c.id = ?`,
  )
    .bind(v_389afb)
    .first<Record<string, unknown>>();
  if (!v_eb25ce) return v_3f4e2e.json({ error: "not_found" }, 404);

  const v_8673d6 = (
    await v_3f4e2e.env.DB.prepare(
      `SELECT s.id, s.relation, s.role, s.status,
              s.target_user_id AS targetUserId,
              s.invite_email AS inviteEmail,
              u.name AS targetUserName
         FROM clone_shares s
         LEFT JOIN users u ON u.id = s.target_user_id
        WHERE s.clone_id = ?
        ORDER BY
          CASE s.relation
            WHEN 'mother' THEN 1
            WHEN 'father' THEN 2
            WHEN 'spouse' THEN 3
            WHEN 'sibling' THEN 4
            WHEN 'child'   THEN 5
            ELSE 9
          END, s.id ASC`,
    )
      .bind(v_389afb)
      .all()
  ).results;

  return v_3f4e2e.json({
    clone: v_eb25ce,
    root: {
      userId: v_eb25ce.ownerId,
      name: v_eb25ce.ownerName,
      relation: "self",
      role: "owner",
      status: "accepted",
    },
    members: v_8673d6,
  });
});

v_133c2c.get("/messages/:cloneId", async (v_3f4e2e) => {
  const v_6e0fd3 = Number(v_3f4e2e.req.param("cloneId"));
  const v_18b8bf = (
    await v_3f4e2e.env.DB.prepare(
      `SELECT id, clone_id AS cloneId, user_id AS userId,
              session_id AS sessionId, role, content, status,
              created_at AS createdAt
         FROM messages
        WHERE clone_id = ?
        ORDER BY id DESC
        LIMIT 100`,
    )
      .bind(v_6e0fd3)
      .all()
  ).results;
  return v_3f4e2e.json(v_18b8bf);
});

v_133c2c.get("/oth-path", (v_3f4e2e) => v_3f4e2e.json([]));

v_133c2c.get("/stats", async (v_3f4e2e) => {
  const v_ceb55a = await v_3f4e2e.env.DB.prepare(`SELECT COUNT(*) AS n FROM users`).first<{ n: number }>();
  const v_966588 = await v_3f4e2e.env.DB.prepare(`SELECT COUNT(*) AS n FROM clones`).first<{ n: number }>();
  const v_35f85c = await v_3f4e2e.env.DB.prepare(`SELECT COUNT(*) AS n FROM messages`).first<{ n: number }>();
  const v_e6f3e7 = await v_3f4e2e.env.DB.prepare(`SELECT COALESCE(SUM(credits),0) AS sum FROM users`).first<{
    sum: number;
  }>();
  return v_3f4e2e.json({
    users: v_ceb55a?.n ?? 0,
    clones: v_966588?.n ?? 0,
    messages: v_35f85c?.n ?? 0,
    totalCredits: v_e6f3e7?.sum ?? 0,
  });
});

v_133c2c.get("/otp-logs", async (v_3f4e2e) => {
  const v_f71b56 = new URL(v_3f4e2e.req.url);
  const v_e0c7e8 = (v_f71b56.searchParams.get("email") ?? "").trim().toLowerCase();
  const v_cf2260 = Number(v_f71b56.searchParams.get("limit") ?? 50);
  const v_02be30 = Math.max(1, Math.min(200, Number.isFinite(v_cf2260) ? v_cf2260 : 50));

  const v_18b8bf = v_e0c7e8
    ? (
        await v_3f4e2e.env.DB
          .prepare(
            `SELECT id, email, code, sent_at AS sentAt, expires_at AS expiresAt,
                    status, attempts, verified_at AS verifiedAt
               FROM otp_send_logs
              WHERE email = ?
              ORDER BY sent_at DESC
              LIMIT ?`,
          )
          .bind(v_e0c7e8, v_02be30)
          .all<{
            id: number;
            email: string;
            code: string;
            sentAt: string;
            expiresAt: string;
            status: string;
            attempts: number;
            verifiedAt: string | null;
          }>()
      ).results
    : (
        await v_3f4e2e.env.DB
          .prepare(
            `SELECT id, email, code, sent_at AS sentAt, expires_at AS expiresAt,
                    status, attempts, verified_at AS verifiedAt
               FROM otp_send_logs
              ORDER BY sent_at DESC
              LIMIT ?`,
          )
          .bind(v_02be30)
          .all<{
            id: number;
            email: string;
            code: string;
            sentAt: string;
            expiresAt: string;
            status: string;
            attempts: number;
            verifiedAt: string | null;
          }>()
      ).results;

  return v_3f4e2e.json({ items: v_18b8bf });
});

v_133c2c.get("/oth-path", async (v_3f4e2e) => {
  const v_f71b56 = new URL(v_3f4e2e.req.url);
  const v_cf2260 = Number(v_f71b56.searchParams.get("limit") ?? 100);
  const v_02be30 = Math.max(1, Math.min(500, Number.isFinite(v_cf2260) ? v_cf2260 : 100));
  const v_d308b5 = v_f71b56.searchParams.get("status");

  const v_58ca36 = v_f71b56.searchParams.get("reason");

  const v_abcc8d = ["1=1"];
  const v_925171 = [];
  if (v_d308b5 && ["open", "reviewed", "dismissed"].includes(v_d308b5)) {
    v_abcc8d.push("r.status = ?");
    v_925171.push(v_d308b5);
  }
  if (v_58ca36 === "__empty__") {
    v_abcc8d.push("(r.reason IS NULL OR r.reason = '')");
  } else if (v_58ca36) {
    v_abcc8d.push("r.reason = ?");
    v_925171.push(v_58ca36);
  }

  const v_18b8bf = (
    await v_3f4e2e.env.DB
      .prepare(
        `SELECT r.id AS id,
                r.user_id AS userId,
                u.name AS userName,
                u.email AS userEmail,
                r.clone_id AS cloneId,
                c.name AS cloneName,
                c.username AS cloneUsername,
                c.owner_id AS cloneOwnerId,
                co.name AS cloneOwnerName,
                co.email AS cloneOwnerEmail,
                r.reason AS reason,
                r.status AS status,
                r.created_at AS createdAt,
                r.reviewed_at AS reviewedAt
           FROM clone_reports r
           JOIN users u ON u.id = r.user_id
           JOIN clones c ON c.id = r.clone_id
           LEFT JOIN users co ON co.id = c.owner_id
          WHERE ${v_abcc8d.join(" AND ")}
          ORDER BY r.created_at DESC
          LIMIT ?`,
      )
      .bind(...v_925171, v_02be30)
      .all<{
        id: number;
        userId: number;
        userName: string | null;
        userEmail: string;
        cloneId: number;
        cloneName: string;
        cloneUsername: string;
        cloneOwnerId: number;
        cloneOwnerName: string | null;
        cloneOwnerEmail: string | null;
        reason: string | null;
        status: string;
        createdAt: string;
        reviewedAt: string | null;
      }>()
  ).results;
  return v_3f4e2e.json({ items: v_18b8bf });
});

v_133c2c.get("/oth-path", async (v_3f4e2e) => {
  const v_f71b56 = new URL(v_3f4e2e.req.url);
  const v_cf2260 = Number(v_f71b56.searchParams.get("limit") ?? 100);
  const v_02be30 = Math.max(1, Math.min(500, Number.isFinite(v_cf2260) ? v_cf2260 : 100));
  const v_d308b5 = v_f71b56.searchParams.get("status");
  const v_58ca36 = v_f71b56.searchParams.get("reason");

  const v_abcc8d = ["1=1"];
  const v_925171 = [];
  if (v_d308b5 && ["open", "reviewed", "dismissed", "actioned"].includes(v_d308b5)) {
    v_abcc8d.push("r.status = ?");
    v_925171.push(v_d308b5);
  }
  if (v_58ca36 === "__empty__") {
    v_abcc8d.push("(r.reason IS NULL OR r.reason = '')");
  } else if (v_58ca36) {
    v_abcc8d.push("r.reason = ?");
    v_925171.push(v_58ca36);
  }

  const v_18b8bf = (
    await v_3f4e2e.env.DB
      .prepare(
        `SELECT r.id AS id,
                r.reporter_id AS reporterId,
                ru.name AS reporterName,
                ru.email AS reporterEmail,
                r.target_id AS targetId,
                tu.name AS targetName,
                tu.email AS targetEmail,
                r.reason AS reason,
                r.status AS status,
                r.admin_message AS adminMessage,
                r.created_at AS createdAt,
                r.reviewed_at AS reviewedAt
           FROM user_reports r
           JOIN users ru ON ru.id = r.reporter_id
           JOIN users tu ON tu.id = r.target_id
          WHERE ${v_abcc8d.join(" AND ")}
          ORDER BY r.created_at DESC
          LIMIT ?`,
      )
      .bind(...v_925171, v_02be30)
      .all<{
        id: number;
        reporterId: number;
        reporterName: string | null;
        reporterEmail: string;
        targetId: number;
        targetName: string | null;
        targetEmail: string;
        reason: string | null;
        status: string;
        adminMessage: string | null;
        createdAt: string;
        reviewedAt: string | null;
      }>()
  ).results;
  return v_3f4e2e.json({ items: v_18b8bf });
});

v_133c2c.get("/oth-path", async (v_3f4e2e) => {
  const v_389afb = Number(v_3f4e2e.req.param("id"));
  if (!Number.isInteger(v_389afb) || v_389afb <= 0) return v_3f4e2e.json({ error: "invalid_id" }, 400);

  const v_625c74 = await v_3f4e2e.env.DB
    .prepare(
      `SELECT id, name, email,
              deletion_state AS deletionState,
              suspended_until AS suspendedUntil,
              created_at AS createdAt
         FROM users WHERE id = ?`,
    )
    .bind(v_389afb)
    .first();
  if (!v_625c74) return v_3f4e2e.json({ error: "not_found" }, 404);

  const v_8718c0 = await v_3f4e2e.env.DB
    .prepare(`SELECT COUNT(*) AS n FROM user_warnings WHERE user_id = ?`)
    .bind(v_389afb)
    .first<{ n: number }>();
  const v_d01889 = (
    await v_3f4e2e.env.DB
      .prepare(
        `SELECT id, reason, created_at AS createdAt
           FROM user_warnings WHERE user_id = ? ORDER BY created_at DESC LIMIT 20`,
      )
      .bind(v_389afb)
      .all()
  ).results;
  const v_7baad1 = (
    await v_3f4e2e.env.DB
      .prepare(
        `SELECT r.id AS id, r.reason AS reason, r.status AS status,
                r.created_at AS createdAt, ru.email AS reporterEmail
           FROM user_reports r JOIN users ru ON ru.id = r.reporter_id
          WHERE r.target_id = ? ORDER BY r.created_at DESC LIMIT 50`,
      )
      .bind(v_389afb)
      .all()
  ).results;
  const v_f891e6 = (
    await v_3f4e2e.env.DB
      .prepare(
        `SELECT id, name, username, clone_type AS cloneType,
                deletion_state AS deletionState
           FROM clones WHERE owner_id = ? ORDER BY id DESC LIMIT 100`,
      )
      .bind(v_389afb)
      .all()
  ).results;

  return v_3f4e2e.json({
    user: { ...v_625c74, warningCount: v_8718c0?.n ?? 0 },
    warnings: v_d01889,
    penaltyLog: await v_c60c30(v_3f4e2e.env.DB, v_389afb),
    reports: v_7baad1,
    clones: v_f891e6,
  });
});

v_133c2c.post("/oth-path", async (v_3f4e2e) => {
  const v_389afb = Number(v_3f4e2e.req.param("id"));
  if (!Number.isInteger(v_389afb) || v_389afb <= 0) return v_3f4e2e.json({ error: "invalid_id" }, 400);
  const v_db9be1 = v_299864(v_3f4e2e);

  let v_4d33b2 = {};
  try {
    v_4d33b2 = (await v_3f4e2e.req.json()) as { reportId?: number; reason?: string };
  } catch {

  }

  const v_ceb55a = await v_3f4e2e.env.DB.prepare(`SELECT id FROM users WHERE id = ?`).bind(v_389afb).first();
  if (!v_ceb55a) return v_3f4e2e.json({ error: "not_found" }, 404);

  await v_3f4e2e.env.DB
    .prepare(
      `INSERT INTO user_warnings (user_id, admin_id, report_id, reason)
       VALUES (?, ?, ?, ?)`,
    )
    .bind(v_389afb, v_db9be1, v_4d33b2.reportId ?? null, v_4d33b2.reason ?? null)
    .run();

  const v_7b3f91 = await v_3f4e2e.env.DB
    .prepare(`SELECT COUNT(*) AS n FROM user_warnings WHERE user_id = ?`)
    .bind(v_389afb)
    .first<{ n: number }>();
  const v_e87618 = v_7b3f91?.n ?? 0;

  const v_32000f = await v_3f4e2e.env.DB
    .prepare(
      `SELECT action, suspend_days AS suspendDays FROM report_penalty_rules
        WHERE threshold <= ? ORDER BY threshold DESC LIMIT 1`,
    )
    .bind(v_e87618)
    .first<{ action: string; suspendDays: number | null }>();

  let v_3e0055 = null;
  let v_7f572b = false;
  const v_6a53fd = v_32000f?.suspendDays && v_32000f.suspendDays > 0 ? v_32000f.suspendDays : 0;

  if (v_32000f?.action === "clone_create_ban" && v_6a53fd > 0) {
    v_7f572b = true;
    v_3e0055 = await v_080d61(v_3f4e2e.env.DB, v_389afb, "suspended_until", v_6a53fd);
  } else if (v_32000f?.action === "account_ban" && v_6a53fd > 0) {
    v_7f572b = true;
    v_3e0055 = await v_080d61(v_3f4e2e.env.DB, v_389afb, "banned_until", v_6a53fd);
  }

  if (v_4d33b2.reportId) {

    await v_3f4e2e.env.DB
      .prepare(
        `UPDATE user_reports SET status = 'actioned', reviewed_at = COALESCE(reviewed_at, CURRENT_TIMESTAMP), admin_message = ?
          WHERE id = ?`,
      )
      .bind(v_4d33b2.reason ?? null, v_4d33b2.reportId)
      .run();
  }

  return v_3f4e2e.json({
    ok: true,
    warningCount: v_e87618,
    suspended: v_7f572b,
    suspendedUntil: v_3e0055,
    appliedAction: v_32000f?.action ?? "none",
    appliedSuspendDays: v_32000f?.suspendDays ?? null,
  });
});

v_133c2c.get("/report-penalty-rules", async (v_3f4e2e) => {
  const v_18b8bf = (
    await v_3f4e2e.env.DB
      .prepare(
        `SELECT threshold, title, message, action, suspend_days AS suspendDays, updated_at AS updatedAt
           FROM report_penalty_rules ORDER BY threshold ASC`,
      )
      .all()
  ).results;
  return v_3f4e2e.json({ items: v_18b8bf });
});

v_133c2c.put("/report-penalty-rules/:threshold", async (v_3f4e2e) => {
  const v_d361d7 = Number(v_3f4e2e.req.param("threshold"));
  if (!Number.isInteger(v_d361d7) || v_d361d7 < 1 || v_d361d7 > 99) {
    return v_3f4e2e.json({ error: "invalid_threshold" }, 400);
  }
  let v_4d33b2 = {};
  try {
    v_4d33b2 = (await v_3f4e2e.req.json()) as { action?: string; suspendDays?: number | null; title?: string | null; message?: string | null };
  } catch {

  }
  const v_9f1622 = typeof v_4d33b2.title === "string" ? v_4d33b2.title.trim().slice(0, 100) || null : null;
  const v_a8cd21 = typeof v_4d33b2.message === "string" ? v_4d33b2.message.trim().slice(0, 500) || null : null;

  const v_3b4825 = [
    "warn",
    "clone_deactivate",
    "clone_delete",
    "clone_create_ban",
    "account_ban",
    "account_withdraw",
    "comment_ban",
    "interaction_ban",
    "force_logout",
    "notify_only",

    "device_ban",
  ];

  const v_4b0806 = v_4d33b2.action === "suspend" ? "clone_create_ban" : (v_4d33b2.action ?? "");
  const v_9b064f = v_3b4825.includes(v_4b0806) ? v_4b0806 : "warn";

  const v_d03754 =
    v_9b064f === "clone_create_ban" ||
    v_9b064f === "account_ban" ||
    v_9b064f === "comment_ban" ||
    v_9b064f === "interaction_ban";
  const v_141abe =
    v_d03754 && Number.isInteger(v_4d33b2.suspendDays) && (v_4d33b2.suspendDays as number) > 0
      ? (v_4d33b2.suspendDays as number)
      : null;
  if (v_d03754 && !v_141abe) {
    return v_3f4e2e.json({ error: "suspend_days_required" }, 400);
  }
  await v_3f4e2e.env.DB
    .prepare(
      `INSERT INTO report_penalty_rules (threshold, title, message, action, suspend_days, updated_at)
         VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
       ON CONFLICT(threshold) DO UPDATE SET
         title = excluded.title,
         message = excluded.message,
         action = excluded.action,
         suspend_days = excluded.suspend_days,
         updated_at = CURRENT_TIMESTAMP`,
    )
    .bind(v_d361d7, v_9f1622, v_a8cd21, v_9b064f, v_141abe)
    .run();
  return v_3f4e2e.json({ ok: true, threshold: v_d361d7, title: v_9f1622, message: v_a8cd21, action: v_9b064f, suspendDays: v_141abe });
});

v_133c2c.delete("/report-penalty-rules/:threshold", async (v_3f4e2e) => {
  const v_d361d7 = Number(v_3f4e2e.req.param("threshold"));
  if (!Number.isInteger(v_d361d7) || v_d361d7 < 1) {
    return v_3f4e2e.json({ error: "invalid_threshold" }, 400);
  }
  const v_8f00b9 = await v_3f4e2e.env.DB
    .prepare(`DELETE FROM report_penalty_rules WHERE threshold = ?`)
    .bind(v_d361d7)
    .run();
  return v_3f4e2e.json({ ok: true, deleted: v_8f00b9.meta?.changes ?? 0 });
});

v_133c2c.post("/oth-path", async (v_3f4e2e) => {
  const v_99000e = Number(v_3f4e2e.req.param("reportId"));
  if (!Number.isInteger(v_99000e) || v_99000e <= 0) return v_3f4e2e.json({ error: "invalid_id" }, 400);
  let v_4d33b2 = {};
  try {
    v_4d33b2 = (await v_3f4e2e.req.json()) as { message?: string };
  } catch {

  }

  const v_8f00b9 = await v_3f4e2e.env.DB
    .prepare(
      `UPDATE user_reports SET status = 'dismissed', reviewed_at = COALESCE(reviewed_at, CURRENT_TIMESTAMP), admin_message = ?
        WHERE id = ? AND status IN ('open', 'reviewed')`,
    )
    .bind(v_4d33b2.message ?? null, v_99000e)
    .run();
  return v_3f4e2e.json({ ok: true, updated: v_8f00b9.meta?.changes ?? 0 });
});

v_133c2c.get("/face-recognition/persons", async (v_3f4e2e) => {
  const v_f71b56 = new URL(v_3f4e2e.req.url);
  const v_cf2260 = Number(v_f71b56.searchParams.get("limit") ?? 200);
  const v_02be30 = Math.max(1, Math.min(500, Number.isFinite(v_cf2260) ? v_cf2260 : 200));
  const v_860b21 = v_f71b56.searchParams.get("userId");
  const v_c3457c = v_f71b56.searchParams.get("cloneId");

  const v_abcc8d = ["1=1"];
  const v_925171 = [];
  if (v_860b21 && /^\d+$/.test(v_860b21)) {
    v_abcc8d.push("p.user_id = ?");
    v_925171.push(Number(v_860b21));
  }
  if (v_c3457c && /^\d+$/.test(v_c3457c)) {
    v_abcc8d.push("p.clone_id = ?");
    v_925171.push(Number(v_c3457c));
  }

  const v_18b8bf = (
    await v_3f4e2e.env.DB
      .prepare(
        `SELECT p.id AS personId,
                p.user_id AS userId,
                p.clone_id AS cloneId,
                p.display_name AS displayName,
                p.consent_state AS consentState,
                p.created_at AS createdAt,
                u.name AS userName,
                u.email AS userEmail,
                c.name AS cloneName,
                c.username AS cloneUsername,
                (SELECT COUNT(*) FROM clone_person_faces cpf WHERE cpf.person_id = p.id) AS cloneFaceCount,
                (SELECT COUNT(*) FROM face_embeddings fe WHERE fe.person_id = p.id) AS legacyFaceCount,
                (SELECT MAX(cpf.created_at) FROM clone_person_faces cpf WHERE cpf.person_id = p.id) AS lastEnrollAt,
                (SELECT COUNT(*) FROM clone_person_faces cpf WHERE cpf.person_id = p.id AND cpf.source = 'enroll') AS srcEnroll,
                (SELECT COUNT(*) FROM clone_person_faces cpf WHERE cpf.person_id = p.id AND cpf.source = 'call') AS srcCall,
                (SELECT COUNT(*) FROM clone_person_faces cpf WHERE cpf.person_id = p.id AND cpf.source = 'self') AS srcSelf
           FROM persons p
           JOIN users u ON u.id = p.user_id
           LEFT JOIN clones c ON c.id = p.clone_id
          WHERE ${v_abcc8d.join(" AND ")}
          ORDER BY lastEnrollAt DESC NULLS LAST, p.id DESC
          LIMIT ?`,
      )
      .bind(...v_925171, v_02be30)
      .all<{
        personId: number;
        userId: number;
        cloneId: number | null;
        displayName: string | null;
        consentState: string;
        createdAt: number;
        userName: string | null;
        userEmail: string;
        cloneName: string | null;
        cloneUsername: string | null;
        cloneFaceCount: number;
        legacyFaceCount: number;
        lastEnrollAt: number | null;
        srcEnroll: number;
        srcCall: number;
        srcSelf: number;
      }>()
  ).results;

  return v_3f4e2e.json({ items: v_18b8bf ?? [] });
});

v_133c2c.delete("/face-recognition/persons/:id", async (v_3f4e2e) => {
  const v_ca1ec5 = Number(v_3f4e2e.req.param("id"));
  if (!Number.isInteger(v_ca1ec5) || v_ca1ec5 <= 0) return v_3f4e2e.json({ error: "invalid_id" }, 400);
  const v_3ac7e7 = await v_3f4e2e.env.DB.prepare("SELECT user_id AS userId FROM persons WHERE id = ?").bind(v_ca1ec5).first<{ userId: number }>();
  if (!v_3ac7e7) return v_3f4e2e.json({ error: "not_found" }, 404);
  const { deletePersonCascade: v_430d2b } = await import("../lib/personDelete");
  const v_cb35cb = await v_430d2b(v_3f4e2e.env, v_ca1ec5, v_3ac7e7.userId);
  return v_3f4e2e.json({ ok: true, deletedEmbeddings: v_cb35cb.deletedEmbeddings });
});

v_133c2c.get("/face-recognition/persons/:id/faces", async (v_3f4e2e) => {
  const v_ca1ec5 = Number(v_3f4e2e.req.param("id"));
  if (!Number.isInteger(v_ca1ec5) || v_ca1ec5 <= 0) return v_3f4e2e.json({ error: "invalid_id" }, 400);

  const v_c2273d = (
    await v_3f4e2e.env.DB
      .prepare(
        `SELECT id, 'clone_person_faces' AS tbl, clone_id AS cloneId, vectorize_id AS vectorizeId,
                model, dim, source, created_at AS createdAt
           FROM clone_person_faces WHERE person_id = ?
          ORDER BY created_at DESC LIMIT 200`,
      )
      .bind(v_ca1ec5)
      .all()
  ).results ?? [];
  const v_559989 = (
    await v_3f4e2e.env.DB
      .prepare(
        `SELECT id, 'face_embeddings' AS tbl, NULL AS cloneId, vectorize_id AS vectorizeId,
                model, dim, source, created_at AS createdAt
           FROM face_embeddings WHERE person_id = ?
          ORDER BY created_at DESC LIMIT 200`,
      )
      .bind(v_ca1ec5)
      .all()
  ).results ?? [];

  const v_2b7a6d = [...v_c2273d, ...v_559989] as Array<Record<string, unknown> & { createdAt: number }>;
  v_2b7a6d.sort((v_779914, v_148ff6) => Number(v_148ff6.createdAt) - Number(v_779914.createdAt));
  return v_3f4e2e.json({ items: v_2b7a6d });
});

v_133c2c.get("/homepage-personas", async (v_3f4e2e) => {
  const v_18b8bf = (
    await v_3f4e2e.env.DB.prepare(
      `SELECT hp.clone_id   AS cloneId,
              hp.enabled    AS enabled,
              hp.greeting   AS greeting,
              hp.sort_order AS sortOrder,
              hp.updated_at AS updatedAt,
              c.name        AS name,
              c.username    AS username,
              c.avatar_url  AS avatarUrl,
              c.deletion_state AS deletionState,
              c.admin_suspended_at AS adminSuspendedAt
         FROM homepage_personas hp
         JOIN clones c ON c.id = hp.clone_id
        ORDER BY hp.sort_order ASC, hp.clone_id ASC`,
    ).all()
  ).results ?? [];
  return v_3f4e2e.json({ items: v_18b8bf });
});

v_133c2c.post("/homepage-personas", async (v_3f4e2e) => {
  const v_4d33b2 = (await v_3f4e2e.req.json().catch(() => null)) as
    | { cloneId?: number; greeting?: string | null; sortOrder?: number; enabled?: 0 | 1 }
    | null;
  const v_6e0fd3 = Number(v_4d33b2?.cloneId);
  if (!Number.isFinite(v_6e0fd3) || v_6e0fd3 <= 0) {
    return v_3f4e2e.json({ error: "cloneId_required" }, 400);
  }
  const v_eb25ce = await v_3f4e2e.env.DB.prepare(
    `SELECT id, deletion_state FROM clones WHERE id = ?`,
  )
    .bind(v_6e0fd3)
    .first<{ id: number; deletion_state: string }>();
  if (!v_eb25ce) return v_3f4e2e.json({ error: "clone_not_found" }, 404);
  if (v_eb25ce.deletion_state !== "active") {
    return v_3f4e2e.json({ error: "clone_not_active" }, 409);
  }
  const v_c4eaa2 = typeof v_4d33b2?.greeting === "string" ? v_4d33b2.greeting.trim() || null : null;
  const v_14d0be = Number.isFinite(v_4d33b2?.sortOrder) ? Number(v_4d33b2!.sortOrder) : 100;
  const v_d20c84 = v_4d33b2?.enabled === 1 ? 1 : 0;
  const v_5c2f9f = Date.now();
  await v_3f4e2e.env.DB.prepare(
    `INSERT INTO homepage_personas (clone_id, enabled, greeting, sort_order, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(clone_id) DO UPDATE SET
       enabled    = excluded.enabled,
       greeting   = excluded.greeting,
       sort_order = excluded.sort_order,
       updated_at = excluded.updated_at`,
  )
    .bind(v_6e0fd3, v_d20c84, v_c4eaa2, v_14d0be, v_5c2f9f, v_5c2f9f)
    .run();
  return v_3f4e2e.json({ ok: true, cloneId: v_6e0fd3 });
});

v_133c2c.patch("/homepage-personas/:cloneId", async (v_3f4e2e) => {
  const v_6e0fd3 = Number(v_3f4e2e.req.param("cloneId"));
  if (!Number.isFinite(v_6e0fd3) || v_6e0fd3 <= 0) {
    return v_3f4e2e.json({ error: "cloneId_invalid" }, 400);
  }
  const v_3c8572 = await v_3f4e2e.env.DB.prepare(
    `SELECT clone_id FROM homepage_personas WHERE clone_id = ?`,
  )
    .bind(v_6e0fd3)
    .first();
  if (!v_3c8572) return v_3f4e2e.json({ error: "not_found" }, 404);
  const v_4d33b2 = (await v_3f4e2e.req.json().catch(() => null)) as
    | { enabled?: 0 | 1 | boolean; greeting?: string | null; sortOrder?: number }
    | null;
  if (!v_4d33b2) return v_3f4e2e.json({ error: "body_required" }, 400);

  const v_75ae3e = [];
  const v_925171 = [];
  if (v_4d33b2.enabled !== undefined) {
    v_75ae3e.push("enabled = ?");
    v_925171.push(v_4d33b2.enabled ? 1 : 0);
  }
  if (v_4d33b2.greeting !== undefined) {
    const v_206b88 = typeof v_4d33b2.greeting === "string" ? v_4d33b2.greeting.trim() || null : null;
    v_75ae3e.push("greeting = ?");
    v_925171.push(v_206b88);
  }
  if (v_4d33b2.sortOrder !== undefined && Number.isFinite(v_4d33b2.sortOrder)) {
    v_75ae3e.push("sort_order = ?");
    v_925171.push(Number(v_4d33b2.sortOrder));
  }
  if (v_75ae3e.length === 0) return v_3f4e2e.json({ error: "nothing_to_update" }, 400);
  v_75ae3e.push("updated_at = ?");
  v_925171.push(Date.now());
  v_925171.push(v_6e0fd3);

  await v_3f4e2e.env.DB.prepare(
    `UPDATE homepage_personas SET ${v_75ae3e.join(", ")} WHERE clone_id = ?`,
  )
    .bind(...v_925171)
    .run();
  return v_3f4e2e.json({ ok: true });
});

v_133c2c.delete("/homepage-personas/:cloneId", async (v_3f4e2e) => {
  const v_6e0fd3 = Number(v_3f4e2e.req.param("cloneId"));
  if (!Number.isFinite(v_6e0fd3) || v_6e0fd3 <= 0) {
    return v_3f4e2e.json({ error: "cloneId_invalid" }, 400);
  }
  const v_43c42e = await v_3f4e2e.env.DB.prepare(
    `DELETE FROM homepage_personas WHERE clone_id = ?`,
  )
    .bind(v_6e0fd3)
    .run();
  return v_3f4e2e.json({ ok: true, deleted: v_43c42e.meta.changes ?? 0 });
});
