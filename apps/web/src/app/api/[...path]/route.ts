import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";
const AUTH_COOKIE = "repq1-user-id";
const TOKEN_COOKIE = "repq1-access-token";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return proxy(request, context);
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return proxy(request, context);
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return proxy(request, context);
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return proxy(request, context);
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return proxy(request, context);
}

async function proxy(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  const pathStr = path.join("/");
  const url = new URL(`/${pathStr}${request.nextUrl.search}`, BACKEND_URL);

  const headers = new Headers(request.headers);
  headers.delete("host");
  const token = request.cookies.get(TOKEN_COOKIE)?.value;
  const userId = request.cookies.get(AUTH_COOKIE)?.value;
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  } else if (userId) {
    headers.set("X-User-Id", userId);
  }

  const res = await fetch(url.toString(), {
    method: request.method,
    headers,
    body: request.method !== "GET" && request.method !== "HEAD" ? request.body : undefined,
  });

  const contentType = res.headers.get("content-type") ?? "";
  const isJson = contentType.includes("application/json");

  if (!res.ok) {
    const text = await res.text();
    try {
      const json = JSON.parse(text);
      return NextResponse.json(json, { status: res.status });
    } catch {
      return new NextResponse(text, { status: res.status });
    }
  }

  if (isJson) {
    const json = await res.json();
    return NextResponse.json(json);
  }

  const blob = await res.blob();
  const responseHeaders = new Headers();
  res.headers.forEach((v, k) => {
    if (k.toLowerCase() !== "transfer-encoding") responseHeaders.set(k, v);
  });
  return new NextResponse(blob, {
    status: res.status,
    headers: responseHeaders,
  });
}
