#!/usr/bin/env node

import { v_62db1b } from "atanakbvjkneuejhky";
import { v_086912 } from "hbppvrg";
import { v_171b31 } from "xxkrszo";
import { v_315113 } from "wiosxndes";

const v_85fe46 = process.env.GOOGLE_VISION_API_KEY;
if (!v_85fe46) {
  console.error("❌ GOOGLE_VISION_API_KEY 환경변수를 설정해주세요.");
  console.error("   예) $env:GOOGLE_VISION_API_KEY='AIzaSyXXXXX...'");
  process.exit(1);
}

const v_1441fe = "afterlife-db";
const v_8af88a = ["npx", "wrangler", "d1"];
const v_9f73e0 = ["--remote", "--env", "preview"];

function v_dfd1c4(v_f8df46) {
  const v_10dec2 = `npx wrangler d1 execute ${v_1441fe} ${v_9f73e0.join(" ")} --json --command "${v_f8df46.replace(/"/g, '\\"')}"`;
  const v_8d4337 = v_62db1b(v_10dec2, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  const v_8decf8 = JSON.parse(v_8d4337);
  return v_8decf8[0]?.results ?? [];
}

function v_2ef386(v_9fe22d) {
  v_62db1b(`npx wrangler d1 execute ${v_1441fe} ${v_9f73e0.join(" ")} --file "${v_9fe22d}"`, {
    stdio: "inherit",
  });
}

async function v_a31fa7(v_8a33c8) {
  try {
    const v_132fbc = await fetch(v_8a33c8);
    if (!v_132fbc.ok) return null;
    const v_fbb6da = new Uint8Array(await v_132fbc.arrayBuffer());
    const v_05b441 = v_333679(v_fbb6da);
    if (!v_05b441) return null;

    let v_d8cac9 = "";
    for (const v_148ff6 of v_fbb6da) v_d8cac9 += String.fromCharCode(v_148ff6);
    const v_8a9589 = Buffer.from(v_d8cac9, "binary").toString("base64");

    const v_8f00b9 = await fetch(
      `https://vision.googleapis.com/v1/images:annotate?key=${encodeURIComponent(v_85fe46)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requests: [
            { image: { content: v_8a9589 }, features: [{ type: "FACE_DETECTION", maxResults: 1 }] },
          ],
        }),
      },
    );
    if (!v_8f00b9.ok) return null;
    const v_9390e8 = await v_8f00b9.json();
    const v_7d769d = v_9390e8?.responses?.[0]?.faceAnnotations?.[0];
    if (!v_7d769d?.fdBoundingPoly?.vertices?.length) return null;
    const v_53a0b5 = v_7d769d.fdBoundingPoly.vertices.map((v_81e2ef) => v_81e2ef.y ?? 0);
    const v_eaefbc = (Math.min(...v_53a0b5) + Math.max(...v_53a0b5)) / 2 / v_05b441.height;
    return Math.max(0, Math.min(1, v_eaefbc));
  } catch (v_49263d) {
    console.warn(`  ✗ fetch/vision error: ${v_49263d.message}`);
    return null;
  }
}

function v_333679(v_fbb6da) {
  if (v_fbb6da.length < 24) return null;
  if (v_fbb6da[0] === 0xff && v_fbb6da[1] === 0xd8) {
    let v_ebec57 = 2;
    while (v_ebec57 < v_fbb6da.length - 8) {
      if (v_fbb6da[v_ebec57] !== 0xff) return null;
      const v_35f85c = v_fbb6da[v_ebec57 + 1];
      if (v_35f85c === 0xc0 || v_35f85c === 0xc1 || v_35f85c === 0xc2 || v_35f85c === 0xc3) {
        return { width: (v_fbb6da[v_ebec57 + 7] << 8) | v_fbb6da[v_ebec57 + 8], height: (v_fbb6da[v_ebec57 + 5] << 8) | v_fbb6da[v_ebec57 + 6] };
      }
      const v_267ca3 = (v_fbb6da[v_ebec57 + 2] << 8) | v_fbb6da[v_ebec57 + 3];
      if (v_267ca3 < 2) return null;
      v_ebec57 += 2 + v_267ca3;
    }
    return null;
  }
  if (
    v_fbb6da[0] === 0x89 && v_fbb6da[1] === 0x50 && v_fbb6da[2] === 0x4e && v_fbb6da[3] === 0x47 &&
    v_fbb6da[4] === 0x0d && v_fbb6da[5] === 0x0a && v_fbb6da[6] === 0x1a && v_fbb6da[7] === 0x0a
  ) {
    const v_32f7b8 = (v_fbb6da[16] << 24) | (v_fbb6da[17] << 16) | (v_fbb6da[18] << 8) | v_fbb6da[19];
    const v_65a2cd = (v_fbb6da[20] << 24) | (v_fbb6da[21] << 16) | (v_fbb6da[22] << 8) | v_fbb6da[23];
    return { width: v_32f7b8, height: v_65a2cd };
  }
  return null;
}

console.log("▶ 백필 대상 조회...");
const v_18b8bf = v_dfd1c4(
  "SELECT id, avatar_url FROM clones WHERE face_center_y IS NULL AND avatar_url IS NOT NULL ORDER BY id",
);
console.log(`   ${v_18b8bf.length} clones to process\n`);
if (v_18b8bf.length === 0) {
  console.log("✅ 처리할 대상 없음 — 모두 완료");
  process.exit(0);
}

const v_97eacf = [];
let v_688abd = 0, v_e31be7 = 0;
for (let v_ebec57 = 0; v_ebec57 < v_18b8bf.length; v_ebec57++) {
  const { id: v_389afb, avatar_url: v_071302 } = v_18b8bf[v_ebec57];
  process.stdout.write(`  [${v_ebec57 + 1}/${v_18b8bf.length}] clone=${v_389afb} … `);
  const v_64877a = await v_a31fa7(v_071302);
  if (v_64877a === null) {
    v_e31be7++;
    process.stdout.write("no-face (NULL)\n");
    continue;
  }
  v_688abd++;
  process.stdout.write(`y=${v_64877a.toFixed(3)}\n`);
  v_97eacf.push(`UPDATE clones SET face_center_y = ${v_64877a.toFixed(6)} WHERE id = ${v_389afb};`);
}

console.log(`\n▶ 결과: hits=${v_688abd} misses=${v_e31be7}`);
if (v_97eacf.length === 0) {
  console.log("✅ 업데이트할 row 없음");
  process.exit(0);
}

const v_f40ddd = v_315113(v_171b31(), `backfill-face-${Date.now()}.sql`);
v_086912(v_f40ddd, v_97eacf.join("\n"));
console.log(`▶ UPDATE 실행 (${v_97eacf.length} rows): ${v_f40ddd}`);
v_2ef386(v_f40ddd);
console.log("\n✅ 백필 완료");
