import { NextResponse } from "next/server";
import {
  createSessionToken,
  sessionCookieOptions,
  SESSION_COOKIE,
} from "@/lib/auth-session";
import { createUser, findUserByEmail, isValidEmail } from "@/lib/auth-users";

export const runtime = "nodejs";

const MIN_PASSWORD = 8;

export async function POST(request: Request): Promise<Response> {
  if (!process.env.AUTH_SECRET) {
    return Response.json(
      { error: "Auth is not configured.", code: "auth_not_configured" },
      { status: 503 },
    );
  }

  let body: { name?: unknown; email?: unknown; password?: unknown; agreed?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body.", code: "bad_request" }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const agreed = body.agreed === true;

  if (!name) {
    return Response.json({ error: "Enter your name.", code: "invalid_name" }, { status: 400 });
  }
  if (!isValidEmail(email)) {
    return Response.json({ error: "Enter a valid email.", code: "invalid_email" }, { status: 400 });
  }
  if (password.length < MIN_PASSWORD) {
    return Response.json(
      { error: `Password must be at least ${MIN_PASSWORD} characters.`, code: "weak_password" },
      { status: 400 },
    );
  }
  if (!agreed) {
    return Response.json(
      { error: "Please agree to the policies to create an account.", code: "terms_required" },
      { status: 400 },
    );
  }

  try {
    const existing = await findUserByEmail(email);
    if (existing) {
      return Response.json(
        { error: "An account with that email already exists.", code: "email_taken" },
        { status: 409 },
      );
    }
    await createUser(name, email, password);
    const token = await createSessionToken();
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
    return res;
  } catch (err) {
    const code = err && typeof err === "object" && "code" in err ? String(err.code) : "";
    if (code === "23505") {
      return Response.json(
        { error: "An account with that email already exists.", code: "email_taken" },
        { status: 409 },
      );
    }
    console.error("signup", err);
    return Response.json({ error: "Could not create account.", code: "db_error" }, { status: 500 });
  }
}
