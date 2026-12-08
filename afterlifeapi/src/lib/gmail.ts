

import type { v_273a0c } from "./env";
import { v_3ebe58 } from "./errors";

const v_fd6ba0 = "gmail:access_token:sa";
const v_e3b0ed = "gmail:access_token:refresh";
const v_d7f6cb = "https://oauth2.googleapis.com/token";
const v_57f0fd = "https://gmail.googleapis.com/gmail/v1/users/me/messages/send";

interface CachedAccessToken {
  token: string;
  expiresAt: number; 
}

interface ServiceAccountJson {
  type: string;
  private_key: string;
  client_email: string;
  private_key_id?: string;
  token_uri?: string;
}

function v_fe3dc6(v_fbb6da): string {
  let v_d8cac9 = "";
  for (const v_148ff6 of v_fbb6da) v_d8cac9 += String.fromCharCode(v_148ff6);
  return btoa(v_d8cac9).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function v_de248f(v_fd5f43): string {
  return v_fe3dc6(new TextEncoder().encode(v_fd5f43));
}
function v_4f6d6a(v_546824): ArrayBuffer {
  const v_f23d49 = v_546824
    .replace(/-----BEGIN [A-Z ]+-----/g, "")
    .replace(/-----END [A-Z ]+-----/g, "")
    .replace(/\s+/g, "");
  const v_d8cac9 = atob(v_f23d49);
  const v_83ee53 = new ArrayBuffer(v_d8cac9.length);
  const v_2836d4 = new Uint8Array(v_83ee53);
  for (let v_ebec57 = 0; v_ebec57 < v_d8cac9.length; v_ebec57++) v_2836d4[v_ebec57] = v_d8cac9.charCodeAt(v_ebec57);
  return v_83ee53;
}

async function v_7f0b27(v_9ecef1, v_ba5b75): Promise<{ token: string; expiresIn: number }> {
  let v_89cd1b;
  try {
    v_89cd1b = JSON.parse(v_9ecef1) as ServiceAccountJson;
  } catch {
    throw new v_3ebe58("UPSTREAM_FAILURE", "GOOGLE_SERVICE_ACCOUNT_JSON invalid JSON");
  }
  if (v_89cd1b.type !== "service_account" || !v_89cd1b.private_key || !v_89cd1b.client_email) {
    throw new v_3ebe58("UPSTREAM_FAILURE", "GOOGLE_SERVICE_ACCOUNT_JSON missing required fields");
  }

  const v_546824 = v_89cd1b.private_key.includes("\\n") ? v_89cd1b.private_key.replace(/\\n/g, "\n") : v_89cd1b.private_key;

  const v_5c2f9f = Math.floor(Date.now() / 1000);
  const v_ad8d0d = { alg: "RS256", typ: "JWT", kid: v_89cd1b.private_key_id };
  const v_de0f68 = {
    iss: v_89cd1b.client_email,
    scope: "https://mail.google.com/",
    aud: v_89cd1b.token_uri || v_d7f6cb,
    exp: v_5c2f9f + 3600,
    iat: v_5c2f9f,
    sub: v_ba5b75,
  };
  const v_96f115 = `${v_de248f(JSON.stringify(v_ad8d0d))}.${v_de248f(JSON.stringify(v_de0f68))}`;
  const v_b24339 = await crypto.subtle.importKey(
    "pkcs8",
    v_4f6d6a(v_546824),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const v_f2c979 = await crypto.subtle.sign({ name: "RSASSA-PKCS1-v1_5" }, v_b24339, new TextEncoder().encode(v_96f115));
  const v_56b352 = `${v_96f115}.${v_fe3dc6(new Uint8Array(v_f2c979))}`;

  const v_8f00b9 = await fetch(v_d7f6cb, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: v_56b352,
    }),
  });
  const v_7ecfd1 = (await v_8f00b9.json()) as { access_token?: string; expires_in?: number; error?: string; error_description?: string };
  if (!v_8f00b9.ok || !v_7ecfd1.access_token) {
    throw new v_3ebe58(
      "UPSTREAM_FAILURE",
      `Gmail SA token failed: ${v_7ecfd1.error ?? v_8f00b9.status} ${v_7ecfd1.error_description ?? ""}`,
    );
  }
  return { token: v_7ecfd1.access_token, expiresIn: v_7ecfd1.expires_in ?? 3600 };
}

async function v_91aed3(env: v_273a0c): Promise<{ token: string; expiresIn: number }> {
  const v_4d33b2 = new URLSearchParams({
    client_id: v_c9c489.GOOGLE_CLIENT_ID,
    client_secret: v_c9c489.GOOGLE_CLIENT_SECRET,
    refresh_token: v_c9c489.GOOGLE_REFRESH_TOKEN,
    grant_type: "refresh_token",
  });
  const v_8f00b9 = await fetch(v_d7f6cb, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: v_4d33b2,
  });
  const v_7ecfd1 = (await v_8f00b9.json()) as { access_token?: string; expires_in?: number; error?: string };
  if (!v_8f00b9.ok || !v_7ecfd1.access_token) {
    throw new v_3ebe58(
      "UPSTREAM_FAILURE",
      `Gmail token refresh failed: ${v_7ecfd1.error ?? v_8f00b9.status}`,
    );
  }
  return { token: v_7ecfd1.access_token, expiresIn: v_7ecfd1.expires_in ?? 3600 };
}

async function v_9790e6(env: v_273a0c): Promise<string> {
  const v_b0bf4d = !!v_c9c489.GOOGLE_SERVICE_ACCOUNT_JSON;
  const v_7ac310 = v_b0bf4d ? v_fd6ba0 : v_e3b0ed;
  const v_e2a6a6 = await v_c9c489.KV_AUTH.get<CachedAccessToken>(v_7ac310, "json");
  if (v_e2a6a6 && v_e2a6a6.expiresAt - 60_000 > Date.now()) return v_e2a6a6.token;

  let v_43c42e;
  if (v_b0bf4d) {
    const v_ba5b75 = v_c9c489.GOOGLE_IMPERSONATE || v_c9c489.GMAIL_SENDER;
    try {
      v_43c42e = await v_7f0b27(v_c9c489.GOOGLE_SERVICE_ACCOUNT_JSON!, v_ba5b75);
    } catch (v_49263d) {

      if (v_c9c489.GOOGLE_CLIENT_ID && v_c9c489.GOOGLE_CLIENT_SECRET && v_c9c489.GOOGLE_REFRESH_TOKEN) {
        console.warn("[gmail] SA 실패, refresh_token 폴백:", (v_49263d as Error).message);
        v_43c42e = await v_91aed3(v_c9c489);
      } else {
        throw v_49263d;
      }
    }
  } else {
    v_43c42e = await v_91aed3(v_c9c489);
  }

  const v_aaa6bf = v_43c42e.expiresIn * 1000;
  const v_a448ad = { token: v_43c42e.token, expiresAt: Date.now() + v_aaa6bf };
  await v_c9c489.KV_AUTH.put(v_7ac310, JSON.stringify(v_a448ad), {
    expirationTtl: Math.floor(v_aaa6bf / 1000),
  });
  return v_a448ad.token;
}

function v_75e309(v_fd5f43): string {

  const v_fbb6da = new TextEncoder().encode(v_fd5f43);
  let v_d8cac9 = "";
  for (const v_148ff6 of v_fbb6da) v_d8cac9 += String.fromCharCode(v_148ff6);
  return btoa(v_d8cac9).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function v_a122f8(v_328259): string {

  const v_355782 = `=?UTF-8?B?${btoa(unescape(encodeURIComponent(v_328259.subject)))}?=`;
  const v_a52412 = [
    `From: ${v_328259.from}`,
    `To: ${v_328259.to}`,
    `Subject: ${v_355782}`,
    "MIME-Version: 1.0",
    `Content-Type: text/html; charset="UTF-8"`,
    "Content-Transfer-Encoding: base64",
    "",
    v_75e309(v_328259.html).replace(/-/g, "+").replace(/_/g, "/"),
  ];
  return v_a52412.join("\r\n");
}

export interface SendMailOptions {
  to: string;
  subject: string;
  html: string;

  fromName?: string;
}

export async function v_a71d8b(env: v_273a0c, v_328259): Promise<void> {
  const v_33c3a8 = v_c9c489.GMAIL_SENDER;
  const v_a13c2e = v_328259.fromName ? `${v_328259.fromName} <${v_33c3a8}>` : v_33c3a8;

  if (v_c9c489.ENVIRONMENT === "development" && v_c9c489.MAIL_DRY_RUN === "1") {
    console.log(`[sendMail] DRY_RUN skip to=${v_328259.to} subject=${v_328259.subject}`);
    return;
  }
  console.log(`[sendMail] start to=${v_328259.to} subject=${v_328259.subject} from=${v_a13c2e}`);
  const v_2ca7e0 = await v_9790e6(v_c9c489);
  console.log(`[sendMail] accessToken ok (len=${v_2ca7e0.length})`);
  const v_479f05 = v_75e309(
    v_a122f8({ from: v_a13c2e, to: v_328259.to, subject: v_328259.subject, html: v_328259.html }),
  );

  let v_d8479a = null;
  const v_8f00b9 = await fetch(v_57f0fd, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${v_2ca7e0}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ raw: v_479f05 }),
  });
  const v_af2314 = await v_8f00b9.text();
  console.log(
    `[sendMail] gmail response status=${v_8f00b9.status} body=${v_af2314.slice(0, 300)}`,
  );
  if (!v_8f00b9.ok) {
    v_d8479a = `${v_8f00b9.status}: ${v_af2314.slice(0, 500)}`;
  }

  if (v_c9c489.XRUN_DB) {
    try {
      await v_c9c489.XRUN_DB
        .prepare(
          `INSERT INTO EmailLogs (recipient, subject, body, status, sender, member, error_message, created_at, updated_at)
           VALUES (?, ?, ?, ?, 'afterlife', NULL, ?, datetime('now'), datetime('now'))`,
        )
        .bind(
          v_328259.to,
          v_328259.subject,
          v_328259.html.slice(0, 8000),
          v_d8479a ? "failed" : "sent",
          v_d8479a,
        )
        .run();
    } catch (v_49263d) {
      console.warn("[sendMail] EmailLogs insert failed:", (v_49263d as Error).message);
    }
  }

  if (v_d8479a) {
    throw new v_3ebe58("UPSTREAM_FAILURE", `Gmail send failed (${v_d8479a})`);
  }
}
