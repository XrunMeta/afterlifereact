

import type { v_273a0c } from "./env";

interface VisionResponse {
  responses?: {
    faceAnnotations?: {
      fdBoundingPoly?: {
        vertices?: { x?: number; y?: number }[];
      };
      detectionConfidence?: number;
    }[];
    error?: { code?: number; message?: string };
  }[];
}

export async function v_a31fa7(
  env: v_273a0c,
  v_8a33c8,
): Promise<number | null> {

  const v_3a28a8 = async (v_2ae4e7, v_f91f33 = {}): Promise<void> => {
    try {
      await v_c9c489.DB.prepare(
        `INSERT INTO crash_reports (user_id, ts, is_fatal, message, screen, extra_json) VALUES (NULL, ?, 0, ?, ?, ?)`,
      )
        .bind(
          Date.now(),
          "vision-debug",
          "vision",
          JSON.stringify({ stage: v_2ae4e7, imageUrlTail: v_8a33c8?.slice(-60), ...v_f91f33 }),
        )
        .run();
    } catch {  }
  };

  if (!v_c9c489.GOOGLE_VISION_API_KEY) {
    await v_3a28a8("no-api-key");
    console.log("[vision] GOOGLE_VISION_API_KEY 미설정 → face_center_y null");
    return null;
  }
  if (!v_8a33c8) {
    await v_3a28a8("no-image-url");
    return null;
  }

  try {
    await v_3a28a8("enter-try", { keyLen: v_c9c489.GOOGLE_VISION_API_KEY.length });

    let v_fbb6da = null;
    const v_85b4cd = v_8a33c8.match(/\/oth-path\/files\/(\d+)(?:\?|$)/);
    const v_d9cc3c = /afterlife-api(-preview)?\.xrunkorea\.workers\.dev/.test(v_8a33c8) ||
      /^https?:\/\/(localhost|127\.0\.0\.1)/.test(v_8a33c8);
    if (v_85b4cd && v_d9cc3c) {
      const v_433c46 = Number(v_85b4cd[1]);
      const v_3ac7e7 = await v_c9c489.DB
        .prepare("SELECT r2_key FROM files WHERE id = ? LIMIT 1")
        .bind(v_433c46)
        .first<{ r2_key: string }>();
      if (!v_3ac7e7) {
        await v_3a28a8("img-fetched", { status: 0, ok: false, source: "r2-row-missing", fileId: v_433c46 });
        return null;
      }
      const v_8839e3 = await v_c9c489.R2_ARCHIVE.get(v_3ac7e7.r2_key);
      if (!v_8839e3) {
        await v_3a28a8("img-fetched", { status: 0, ok: false, source: "r2-obj-missing", r2Key: v_3ac7e7.r2_key });
        return null;
      }
      v_fbb6da = new Uint8Array(await v_8839e3.arrayBuffer());
      await v_3a28a8("img-fetched", { status: 200, ok: true, source: "r2-direct", bytesLen: v_fbb6da.length });
    } else {
      const v_132fbc = await fetch(v_8a33c8);
      await v_3a28a8("img-fetched", { status: v_132fbc.status, ok: v_132fbc.ok, source: "external-fetch" });
      if (!v_132fbc.ok) {
        console.warn(`[vision] image fetch failed status=${v_132fbc.status} url=${v_8a33c8.slice(0, 80)}`);
        return null;
      }
      v_fbb6da = new Uint8Array(await v_132fbc.arrayBuffer());
    }
    const v_05b441 = v_333679(v_fbb6da);
    await v_3a28a8("img-sized", { bytesLen: v_fbb6da.length, size: v_05b441 });
    if (!v_05b441) {
      console.warn(`[vision] unsupported image format (not JPEG/PNG)`);
      return null;
    }

    const v_8a9589 = v_222d64(v_fbb6da);
    const v_8a32c8 = `https://vision.googleapis.com/v1/images:annotate?key=${encodeURIComponent(v_c9c489.GOOGLE_VISION_API_KEY)}`;
    const v_2668f2 = await fetch(v_8a32c8, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        requests: [
          {
            image: { content: v_8a9589 },
            features: [{ type: "FACE_DETECTION", maxResults: 1 }],
          },
        ],
      }),
    });

    if (!v_2668f2.ok) {
      const v_4d2eef = await v_2668f2.text();
      console.warn(`[vision] API call failed status=${v_2668f2.status} body=${v_4d2eef.slice(0, 300)}`);
      return null;
    }
    const v_9390e8 = (await v_2668f2.json()) as VisionResponse;
    const v_eb792a = v_9390e8.responses?.[0];

    try {
      await v_c9c489.DB.prepare(
        `INSERT INTO crash_reports (user_id, ts, is_fatal, message, screen, extra_json)
         VALUES (NULL, ?, 0, ?, ?, ?)`,
      )
        .bind(
          Date.now(),
          "vision-debug",
          "vision",
          JSON.stringify({
            imageUrlTail: v_8a33c8.slice(-60),
            imageSize: v_05b441,
            httpStatus: v_2668f2.status,
            hasError: !!v_eb792a?.error,
            errorMessage: v_eb792a?.error?.message ?? null,
            errorCode: v_eb792a?.error?.code ?? null,
            faceAnnotationsCount: v_eb792a?.faceAnnotations?.length ?? 0,
            hasFirstFaceVertices: !!v_eb792a?.faceAnnotations?.[0]?.fdBoundingPoly?.vertices?.length,
            firstFaceConfidence: v_eb792a?.faceAnnotations?.[0]?.detectionConfidence ?? null,
            rawResponseFirst500: JSON.stringify(v_9390e8).slice(0, 500),
          }),
        )
        .run();
    } catch {

    }

    if (v_eb792a?.error) {
      console.warn(`[vision] API error: ${v_eb792a.error.message}`);
      return null;
    }
    const v_7d769d = v_eb792a?.faceAnnotations?.[0];
    if (!v_7d769d?.fdBoundingPoly?.vertices?.length) {
      console.log(`[vision] no face detected`);
      return null;
    }

    const v_53a0b5 = v_7d769d.fdBoundingPoly.vertices.map((v_81e2ef) => v_81e2ef.y ?? 0);
    const v_60c71c = (Math.min(...v_53a0b5) + Math.max(...v_53a0b5)) / 2;
    const v_eaefbc = v_60c71c / v_05b441.height;
    const v_665c62 = Math.max(0, Math.min(1, v_eaefbc));
    console.log(
      `[vision] face detected center_y=${v_665c62.toFixed(3)} (px=${v_60c71c.toFixed(0)}/${v_05b441.height}) confidence=${v_7d769d.detectionConfidence?.toFixed(2) ?? "?"}`,
    );
    return v_665c62;
  } catch (v_49263d) {
    console.error(`[vision] unexpected error: ${(v_49263d as Error).message}`);
    return null;
  }
}

function v_333679(v_fbb6da): { width: number; height: number } | null {
  if (v_fbb6da.length < 24) return null;

  if (v_fbb6da[0] === 0xff && v_fbb6da[1] === 0xd8) {
    let v_ebec57 = 2;
    while (v_ebec57 < v_fbb6da.length - 8) {
      if (v_fbb6da[v_ebec57] !== 0xff) return null;
      const v_5e3dbb = v_fbb6da[v_ebec57 + 1];
      if (v_5e3dbb === 0xc0 || v_5e3dbb === 0xc1 || v_5e3dbb === 0xc2 || v_5e3dbb === 0xc3) {

        const v_c86e33 = ((v_fbb6da[v_ebec57 + 5] ?? 0) << 8) | (v_fbb6da[v_ebec57 + 6] ?? 0);
        const v_8e4fb6 = ((v_fbb6da[v_ebec57 + 7] ?? 0) << 8) | (v_fbb6da[v_ebec57 + 8] ?? 0);
        return { width: v_8e4fb6, height: v_c86e33 };
      }

      const v_7dc832 = ((v_fbb6da[v_ebec57 + 2] ?? 0) << 8) | (v_fbb6da[v_ebec57 + 3] ?? 0);
      if (v_7dc832 < 2) return null;
      v_ebec57 += 2 + v_7dc832;
    }
    return null;
  }

  if (
    v_fbb6da[0] === 0x89 && v_fbb6da[1] === 0x50 && v_fbb6da[2] === 0x4e && v_fbb6da[3] === 0x47 &&
    v_fbb6da[4] === 0x0d && v_fbb6da[5] === 0x0a && v_fbb6da[6] === 0x1a && v_fbb6da[7] === 0x0a
  ) {
    const v_8e4fb6 = ((v_fbb6da[16] ?? 0) << 24) | ((v_fbb6da[17] ?? 0) << 16) | ((v_fbb6da[18] ?? 0) << 8) | (v_fbb6da[19] ?? 0);
    const v_c86e33 = ((v_fbb6da[20] ?? 0) << 24) | ((v_fbb6da[21] ?? 0) << 16) | ((v_fbb6da[22] ?? 0) << 8) | (v_fbb6da[23] ?? 0);
    return { width: v_8e4fb6, height: v_c86e33 };
  }

  return null;
}

function v_222d64(v_fbb6da): string {
  let v_d8cac9 = "";
  for (const v_148ff6 of v_fbb6da) v_d8cac9 += String.fromCharCode(v_148ff6);
  return btoa(v_d8cac9);
}

export async function v_97e705(
  env: v_273a0c,
  v_a1651b,
  v_6e0fd3,
  v_8a33c8,
): Promise<void> {
  try {
    const v_64877a = v_8a33c8 ? await v_a31fa7(v_c9c489, v_8a33c8) : null;
    await v_a1651b
      .prepare("UPDATE clones SET face_center_y = ? WHERE id = ?")
      .bind(v_64877a, v_6e0fd3)
      .run();
    console.log(`[vision] clone=${v_6e0fd3} face_center_y=${v_64877a === null ? "NULL" : v_64877a.toFixed(3)} updated`);
  } catch (v_49263d) {
    console.error(`[vision] updateCloneFaceCenterY clone=${v_6e0fd3} failed: ${(v_49263d as Error).message}`);
  }
}
