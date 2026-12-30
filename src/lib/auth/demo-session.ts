/**
 * Edge-compatible HMAC-SHA256 session token helper for Demo Admin Authentication.
 * Uses Web Crypto API so it runs identically in Next.js Edge Middleware and Node API routes.
 * NOTE: When Supabase is configured, real Supabase Auth + RLS takes precedence.
 */

export const DEMO_SESSION_COOKIE = "qubee_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

function getSigningSecret(): string {
  return (
    process.env.DEMO_ADMIN_SESSION_SECRET ||
    "qubee-demo-local-signing-key-change-in-production-env"
  );
}

export function getDemoCredentials() {
  return {
    username: process.env.DEMO_ADMIN_USERNAME || "admin",
    password: process.env.DEMO_ADMIN_PASSWORD || "admin123",
  };
}

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function base64UrlEncode(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlDecode(input: string): string | null {
  try {
    const padded = input.replace(/-/g, "+").replace(/_/g, "/");
    const padLen = (4 - (padded.length % 4)) % 4;
    const binary = atob(padded + "=".repeat(padLen));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

async function hmacSign(payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(getSigningSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(payload)
  );
  return toHex(sig);
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function createDemoSessionToken(username: string): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = base64UrlEncode(JSON.stringify({ u: username, exp }));
  const sig = await hmacSign(payload);
  return `${payload}.${sig}`;
}

export async function verifyDemoSessionToken(
  token: string | undefined | null
): Promise<{ username: string } | null> {
  if (!token || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;

  const expected = await hmacSign(payload);
  if (!safeEqual(sig, expected)) return null;

  const decoded = base64UrlDecode(payload);
  if (!decoded) return null;

  try {
    const parsed = JSON.parse(decoded) as { u?: string; exp?: number };
    if (!parsed.u || typeof parsed.exp !== "number") return null;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return { username: parsed.u };
  } catch {
    return null;
  }
}

export function verifyDemoPasswordInput(
  inputUsername: string,
  inputPassword: string
): boolean {
  const creds = getDemoCredentials();
  const userOk = safeEqual(inputUsername.trim(), creds.username);
  const passOk = safeEqual(inputPassword, creds.password);
  return userOk && passOk;
}
