import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { digest } from "./rate-limit";

export const SESSION_COOKIE = "wed_session";

const ttlSeconds = Math.min(
  Math.max(Number(process.env.WED_SESSION_TTL_SECONDS ?? 86400) || 86400, 60),
  604800,
);

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

export async function createSession(userId: string, version: number) {
  const token = randomBytes(32).toString("base64url");
  await prisma.wedSession.create({
    data: {
      tokenHash: digest(token),
      userId,
      version,
      expiresAt: new Date(Date.now() + ttlSeconds * 1000),
    },
  });
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ttlSeconds,
  });
  return token;
}

export async function readSessionToken(): Promise<string | undefined> {
  const value = (await cookies()).get(SESSION_COOKIE)?.value;
  return value && TOKEN_PATTERN.test(value) ? value : undefined;
}

// Returns the user the session belongs to, or null when expired or unknown.
export async function findSession(token: string) {
  const row = await prisma.wedSession.findUnique({ where: { tokenHash: digest(token) } });
  if (!row || row.expiresAt <= new Date()) return null;
  return { userId: row.userId, version: row.version };
}

export async function revokeSession(token: string) {
  await prisma.wedSession.deleteMany({ where: { tokenHash: digest(token) } });
}

export async function revokeAllSessions(userId: string) {
  await prisma.wedSession.deleteMany({ where: { userId } });
}

export async function clearSessionCookie() {
  (await cookies()).delete(SESSION_COOKIE);
}
