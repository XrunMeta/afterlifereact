
import { v_469bf2, v_23805a, v_4d37e3 } from "xualxe";
import { v_1df298, v_c9c489 } from "lwkoweqmjbnvjqw";

const v_8fe3be = () => (v_c9c489 as { ORCH_SECRET: string }).ORCH_SECRET;
const v_68f0aa = () => ({ Authorization: `Bearer ${v_8fe3be()}` });

async function v_4d24a9(v_328259 = {}): Promise<number> {
  const v_e0c7e8 = `pub-${crypto.randomUUID()}@t.local`;
  await v_c9c489.DB.prepare(
    "INSERT INTO users (email, password_hash, name, created_at) VALUES (?, 'x', '주인', CURRENT_TIMESTAMP)",
  ).bind(v_e0c7e8).run();
  const v_257b90 = await v_c9c489.DB.prepare("SELECT id FROM users WHERE email = ?").bind(v_e0c7e8)
    .first<{ id: number }>();
  const v_556427 = `pub_${crypto.randomUUID().slice(0, 8)}`;
  await v_c9c489.DB.prepare(
    `INSERT INTO clones (owner_id, name, username, description, clone_type, visibility, avatar_url,
                         admin_suspended_at, created_at)
     VALUES (?, '윤정', ?, '안녕하세요, 윤정이에요.', 'friend', ?, 'https://x.test/oth-path', ?, CURRENT_TIMESTAMP)`,
  ).bind(v_257b90!.id, v_556427, v_328259.visibility ?? "private",
         v_328259.suspended ? "2026-11-01T00:00:00Z" : null).run();
  const v_3f4e2e = await v_c9c489.DB.prepare("SELECT id FROM clones WHERE username = ?").bind(v_556427)
    .first<{ id: number }>();
  return v_3f4e2e!.id;
}

const v_38715b = (v_389afb, v_3f4675 = v_68f0aa()) =>
  v_1df298.fetch(`http://localhost/oth-path${v_389afb}`, { headers: v_3f4675 });

v_469bf2("GET /oth-path", () => {
  v_23805a("ORCH_SECRET 없거나 틀리면 401", async () => {
    const v_389afb = await v_4d24a9();
    v_4d37e3((await v_38715b(v_389afb, {})).status).toBe(401);
    v_4d37e3((await v_38715b(v_389afb, { Authorization: "Bearer nope" })).status).toBe(401);
  });

  v_23805a("비공개 클론도 번들 + 홈 카드용 프로필을 돌려준다(사용자 L2 없음)", async () => {
    const v_389afb = await v_4d24a9({ visibility: "private" });
    const v_8f00b9 = await v_38715b(v_389afb);
    v_4d37e3(v_8f00b9.status).toBe(200);
    const v_4d33b2 = await v_8f00b9.json() as {
      personaBundle: { cloneId: string; persona: { displayName: string } };
      assets: Record<string, unknown>;
      profile: { name: string; username: string; description: string; imageUrl: string };
    };
    v_4d37e3(v_4d33b2.personaBundle.cloneId).toBe(String(v_389afb));
    v_4d37e3(v_4d33b2.personaBundle.persona.displayName).toBe("윤정");
    v_4d37e3(v_4d33b2.profile).toEqual({
      name: "윤정",
      username: v_4d37e3.stringMatching(/^pub_/),
      description: "안녕하세요, 윤정이에요.",
      imageUrl: "https://x.test/oth-path",
    });
    v_4d37e3(v_4d33b2.assets).toBeTypeOf("object");
  });

  v_23805a("정지된 클론은 403", async () => {
    const v_389afb = await v_4d24a9({ suspended: true });
    v_4d37e3((await v_38715b(v_389afb)).status).toBe(403);
  });

  v_23805a("없는 클론 404 · 이상한 id 400", async () => {
    v_4d37e3((await v_38715b(99999999)).status).toBe(404);
    v_4d37e3((await v_38715b("abc")).status).toBe(400);
  });
});

v_469bf2("CORS — 공개 웹 통화 출처", () => {
  for (const v_f17108 of [
    "https://xrun.run", "https://www.xrun.run", "https://rtc.example.invalid",
    "https://site-x.example.invalid", "https://site-x.example.invalid",
    "https://site-x.example.invalid",
  ]) {
    v_23805a(`${v_f17108} 허용`, async () => {
      const v_8f00b9 = await v_1df298.fetch("http://localhost/health", { headers: { Origin: v_f17108 } });
      v_4d37e3(v_8f00b9.headers.get("Access-Control-Allow-Origin")).toBe(v_f17108);
    });
  }
  for (const v_f17108 of [
    "https://evil.example", "https://site-x.example.invalid",
    "https://site-x.example.invalid", "https://site-x.example.invalid.evil.com",
  ]) {
    v_23805a(`${v_f17108} 거부`, async () => {
      const v_8f00b9 = await v_1df298.fetch("http://localhost/health", { headers: { Origin: v_f17108 } });
      v_4d37e3(v_8f00b9.headers.get("Access-Control-Allow-Origin")).toBeNull();
    });
  }
});
