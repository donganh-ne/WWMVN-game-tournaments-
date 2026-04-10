import { getServerSession } from "next-auth";
import { authOptions } from "./auth";
import { NextResponse } from "next/server";

export async function getSession() {
  return getServerSession(authOptions);
}

export function jsonResponse(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

export function errorResponse(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function requireAuth(roles?: string[]) {
  const session = await getSession();
  if (!session?.user) {
    return { error: errorResponse("Unauthorized", 401), session: null, user: null };
  }
  const user = session.user as any;
  if (roles && !roles.includes(user.role)) {
    return { error: errorResponse("Forbidden", 403), session: null, user: null };
  }
  return { error: null, session, user };
}
