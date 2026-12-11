

import type { v_437670 } from "zmui";
import type { v_de0a25 } from "./env";
import { v_2703c5 } from "./jwt";

export function v_74c502(v_81fc5c = ""): string {
  const v_e2a85c = v_81fc5c ? `${v_81fc5c}.` : "";
  return `${v_e2a85c}deleted_at IS NULL AND ${v_e2a85c}deletion_state = 'active'`;
}

export function v_a9ae28(v_81fc5c = ""): string {
  const v_e2a85c = v_81fc5c ? `${v_81fc5c}.` : "";

  return `${v_e2a85c}admin_suspended_at IS NULL AND NOT EXISTS (SELECT 1 FROM users ou WHERE ou.id = ${v_e2a85c}owner_id AND ou.deactivated_at IS NOT NULL)`;
}

export interface CloneRow {
  id: number;
  owner_id: number;
  name: string;
  username: string;
  description: string | null;
  clone_type: string;
  category: string | null;
  visibility: string;
  avatar_url: string | null;
  cover_image_url: string | null;
  voice_type: string | null;
  voice_preset_id: number | null;
  training_status: string;
  created_at: string;
  followers_count: number;
  messages_count: number;
  gifts_count: number;

  is_system: number;

  idle_video_url: string | null;
  voice_se_url: string | null;

  filler_video_urls: string | null;

  guide_video_urls: string | null;

  relation: string | null;

  admin_suspended_at: string | null;

  pipeline: string;

  viseme_prefix: string | null;

  avatar_sdk_glb_url: string | null;
  avatar_sdk_id: string | null;

  tts_output: string;

  face_center_y: number | null;

  is_fortune: number;
}

export async function v_5d4a51(
  v_a1651b,
  v_6e0fd3,
): Promise<CloneRow | null> {
  return await v_a1651b
    .prepare(
      `SELECT c.id, c.owner_id, c.name, c.username, c.description, c.clone_type,
              c.category, c.visibility, c.avatar_url, c.cover_image_url,
              c.voice_type, c.voice_preset_id, c.training_status, c.created_at,
              c.is_system,
              c.idle_video_url, c.voice_se_url, c.filler_video_urls, c.guide_video_urls,
              c.relation,
              -- 2026-10-23: 주인 계정 비활성화도 정지와 같이 취급(타인 상세·채팅·통화·선물 차단).
              COALESCE(c.admin_suspended_at,
                       (SELECT u.deactivated_at FROM users u WHERE u.id = c.owner_id)) AS admin_suspended_at,
              c.pipeline, c.viseme_prefix,
              c.avatar_sdk_glb_url, c.avatar_sdk_id, c.tts_output,
              c.face_center_y, c.is_fortune,
              COALESCE(s.followers_count, 0) AS followers_count,
              COALESCE(s.messages_count, 0)  AS messages_count,
              COALESCE(s.gifts_count, 0)     AS gifts_count
         FROM clones c
         LEFT JOIN clone_stats s ON s.clone_id = c.id
        WHERE c.id = ? AND ${v_74c502("c")}`,
    )
    .bind(v_6e0fd3)
    .first<CloneRow>();
}

export async function v_7adf64(
  v_a1651b,
  v_6e0fd3,
  v_43e90c,
): Promise<"owner" | "viewer" | null> {
  const v_3ac7e7 = await v_a1651b
    .prepare(
      `SELECT role FROM clone_shares
        WHERE clone_id = ? AND target_user_id = ? AND status = 'accepted'
        LIMIT 1`,
    )
    .bind(v_6e0fd3, v_43e90c)
    .first<{ role: "owner" | "viewer" }>();
  return v_3ac7e7?.role ?? null;
}

export async function v_d43218(
  v_a1651b,
  v_1badb6,
  v_43e90c,
): Promise<boolean> {
  if (v_43e90c === null || v_43e90c === v_1badb6) return false;
  const v_3ac7e7 = await v_a1651b
    .prepare(`SELECT 1 AS x FROM user_blocks WHERE blocker_id = ? AND blocked_id = ? LIMIT 1`)
    .bind(v_1badb6, v_43e90c)
    .first<{ x: number }>();
  return !!v_3ac7e7;
}

export async function v_ab84f6(
  v_a1651b,
  v_6e0fd3,
  v_43e90c,
): Promise<boolean> {
  const v_3ac7e7 = await v_a1651b
    .prepare(`SELECT 1 AS x FROM clone_follows WHERE clone_id = ? AND user_id = ?`)
    .bind(v_6e0fd3, v_43e90c)
    .first<{ x: number }>();
  return !!v_3ac7e7;
}

export async function v_efcb2d(
  c: v_437670<v_de0a25>,
): Promise<number | null> {
  const v_ad8d0d = v_3f4e2e.req.header("Authorization");
  if (!v_ad8d0d?.startsWith("Bearer ")) return null;
  try {
    const v_931bf0 = await v_2703c5<{ sub: number; kind?: string }>(
      v_ad8d0d.slice(7),
      v_3f4e2e.env.JWT_ACCESS_SECRET,
    );
    if (v_931bf0.kind && v_931bf0.kind !== "access") return null;
    const v_0c8987 = typeof v_931bf0.sub === "string" ? Number(v_931bf0.sub) : v_931bf0.sub;
    return Number.isInteger(v_0c8987) && v_0c8987 > 0 ? v_0c8987 : null;
  } catch {
    return null;
  }
}

export type ViewerRole = "owner" | "viewer" | "follower" | "guest";

export type ResponseViewerRole = "owner" | "coowner" | "follower";

export async function v_d875d1(
  v_a1651b,
  v_eb25ce,
  v_43e90c,
): Promise<ResponseViewerRole | null> {
  if (v_43e90c === null) return null;
  if (v_43e90c === v_eb25ce.owner_id) return "owner";

  if (await v_d43218(v_a1651b, v_eb25ce.owner_id, v_43e90c)) return null;
  const v_c2bdf9 = await v_7adf64(v_a1651b, v_eb25ce.id, v_43e90c);
  if (v_c2bdf9 !== null) return "coowner";
  if (await v_ab84f6(v_a1651b, v_eb25ce.id, v_43e90c)) return "follower";
  return null;
}

export function v_a697ec(
  v_eb25ce,
  v_00efe2,
): boolean {
  if (!v_eb25ce.admin_suspended_at) return false;
  return v_00efe2 !== "owner" && v_00efe2 !== "coowner";
}

export async function v_0b07b9(
  v_a1651b,
  v_6e0fd3,
  v_43e90c,
): Promise<CloneRow | null> {
  const v_eb25ce = await v_5d4a51(v_a1651b, v_6e0fd3);
  if (!v_eb25ce) return null;
  const v_00efe2 = await v_d875d1(v_a1651b, v_eb25ce, v_43e90c);
  if (!v_00efe2 && v_eb25ce.visibility !== "public") return null;
  if (v_a697ec(v_eb25ce, v_00efe2)) return null;
  return v_eb25ce;
}

export async function v_09d461(
  c: v_437670<v_de0a25>,
  v_eb25ce,
  v_43e90c,
): Promise<ViewerRole | null> {
  if (v_43e90c === v_eb25ce.owner_id) return "owner";

  if (v_43e90c !== null && (await v_d43218(v_3f4e2e.env.DB, v_eb25ce.owner_id, v_43e90c))) {
    return null;
  }
  if (v_43e90c !== null) {
    const v_c2bdf9 = await v_7adf64(v_3f4e2e.env.DB, v_eb25ce.id, v_43e90c);
    if (v_c2bdf9 === "owner") return "owner";
    if (v_c2bdf9 === "viewer") return "viewer";
  }
  if (v_eb25ce.visibility === "public") {
    if (v_43e90c !== null && (await v_ab84f6(v_3f4e2e.env.DB, v_eb25ce.id, v_43e90c))) {
      return "follower";
    }
    return "guest";
  }
  if (v_eb25ce.visibility === "followers") {
    if (v_43e90c !== null && (await v_ab84f6(v_3f4e2e.env.DB, v_eb25ce.id, v_43e90c))) {
      return "follower";
    }
    return null;
  }
  return null;
}

export function v_7a9d93(
  v_eb25ce,
  v_22da99,
): boolean {
  if (!v_eb25ce.admin_suspended_at) return false;
  return v_22da99 !== "owner";
}
