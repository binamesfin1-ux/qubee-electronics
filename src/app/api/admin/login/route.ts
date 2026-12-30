import { NextResponse } from "next/server";
import {
  DEMO_SESSION_COOKIE,
  createDemoSessionToken,
  verifyDemoPasswordInput,
} from "@/lib/auth/demo-session";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function POST(request: Request) {
  if (isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Use Supabase authentication in live mode." },
      { status: 400 }
    );
  }

  let body: { username?: string; password?: string };
  try {
    body = (await request.json()) as { username?: string; password?: string };
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const username = String(body.username || "");
  const password = String(body.password || "");

  if (!username.trim() || !password) {
    return NextResponse.json(
      { error: "Username and password are required." },
      { status: 400 }
    );
  }

  if (!verifyDemoPasswordInput(username, password)) {
    return NextResponse.json(
      { error: "Invalid username or password." },
      { status: 401 }
    );
  }

  const token = await createDemoSessionToken(username.trim());
  const response = NextResponse.json({ ok: true, username: username.trim() });

  response.cookies.set(DEMO_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production" && request.url.startsWith("https://"),
    maxAge: 60 * 60 * 8,
  });

  return response;
}
