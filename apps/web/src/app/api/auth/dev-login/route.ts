import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const userId = body?.userId;
  if (!userId || typeof userId !== "string") {
    return NextResponse.json({ error: "userId required" }, { status: 400 });
  }

  const apiRes = await fetch(`${BACKEND_URL}/auth/dev-login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId }),
  });

  if (!apiRes.ok) {
    const err = await apiRes.json().catch(() => ({}));
    return NextResponse.json(
      { error: err.message ?? "Dev login failed" },
      { status: apiRes.status }
    );
  }

  const { accessToken } = await apiRes.json();
  const res = NextResponse.json({ ok: true });

  const cookieOpts = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  };

  if (accessToken) {
    res.cookies.set("repq1-access-token", accessToken, cookieOpts);
  }
  res.cookies.set("repq1-user-id", userId, cookieOpts);
  return res;
}
