import { randomBytes } from "node:crypto";
import { hash, verify } from "@node-rs/argon2";
import { prisma } from "@/lib/prisma";
import { ApiError } from "./http";
import { findSession, revokeAllSessions, revokeSession, createSession, readSessionToken } from "./session";
import { consumeRateLimit, digest } from "./rate-limit";

export type WedRole = "ADMIN" | "CUSTOMER";

const invalidCredentials = () => new ApiError(401, "INVALID_CREDENTIALS", "Invalid email or password");
const unauthorized = () => new ApiError(401, "UNAUTHENTICATED", "A valid session is required");

let dummyHash: Promise<string> | undefined;

// Password-change flow: a user with mustChangePassword must finish within the temporary window.
const activeWhere = () => ({
  deletedAt: null,
  OR: [{ mustChangePassword: false }, { temporaryPasswordExpiresAt: { gt: new Date() } }],
});

export async function login(email: string, password: string, honeypot: string) {
  if (honeypot) throw invalidCredentials();

  const user = await prisma.wedUser.findUnique({
    where: { email },
    select: {
      id: true, email: true, role: true, version: true, passwordHash: true,
      deletedAt: true, mustChangePassword: true, temporaryPasswordExpiresAt: true,
    },
  });
  // Verify against a dummy hash when the user is unknown, to keep timing similar.
  const stored = user?.passwordHash ?? (await (dummyHash ??= hash(randomBytes(32).toString("hex"))));
  const matches = await verify(stored, password);
  if (
    !user || !matches || user.deletedAt !== null ||
    (user.mustChangePassword && (!user.temporaryPasswordExpiresAt || user.temporaryPasswordExpiresAt <= new Date()))
  ) {
    throw invalidCredentials();
  }
  return { id: user.id, email: user.email, role: user.role as WedRole, version: user.version };
}

export async function loginRateLimited(ip: string, email: string) {
  const [byIp, byAccount] = await Promise.all([
    consumeRateLimit(`login:ip:${digest(ip)}`, 100, 60_000),
    consumeRateLimit(`login:account:${digest(email)}`, 10, 60_000),
  ]);
  return byIp && byAccount;
}

// Resolves the signed-in user from the session cookie. Enforces the password-change gate
// unless `allowPasswordChange` is set.
export async function authenticate(allowPasswordChange = false) {
  const token = await readSessionToken();
  if (!token) throw unauthorized();
  const session = await findSession(token);
  if (!session) throw unauthorized();

  const user = await prisma.wedUser.findFirst({
    where: { id: session.userId, version: session.version, ...activeWhere() },
    select: { id: true, email: true, role: true, mustChangePassword: true },
  });
  if (!user) throw unauthorized();
  if (user.mustChangePassword && !allowPasswordChange) {
    throw new ApiError(403, "FORBIDDEN", "Password change required");
  }
  return { id: user.id, email: user.email, role: user.role as WedRole, mustChangePassword: user.mustChangePassword, token };
}

export async function requireRole(role: WedRole) {
  const user = await authenticate();
  if (user.role !== role) {
    throw new ApiError(403, "FORBIDDEN", role === "ADMIN" ? "Admin access is required" : "Customer access is required");
  }
  return user;
}

export async function changePassword(
  role: WedRole,
  current: string,
  password: string,
  confirmation: string,
  ip: string,
) {
  if (password !== confirmation) throw new ApiError(400, "INVALID_PASSWORD_CHANGE", "Passwords do not match");
  const user = await authenticate(true);
  if (user.role !== role) {
    throw new ApiError(403, "FORBIDDEN", role === "ADMIN" ? "Admin access is required" : "Customer access is required");
  }

  const allowed = await consumeRateLimit(`password-change:ip:${digest(ip)}`, 100, 60_000)
    && await consumeRateLimit(`password-change:account:${digest(user.email)}`, 10, 60_000);
  if (!allowed) throw new ApiError(429, "RATE_LIMITED", "Too many attempts");

  const invalid = () => new ApiError(400, "INVALID_PASSWORD_CHANGE", "Invalid password change");
  if (password.length < 15 || password.length > 128) throw invalid();
  // Customers on a forced change have a temporary password and may skip the current-password check.
  const skipCurrent = role === "CUSTOMER" && user.mustChangePassword;
  if (!skipCurrent && (current.length < 1 || current.length > 128 || password === current)) throw invalid();

  const credentials = await prisma.wedUser.findUnique({
    where: { id: user.id },
    select: { id: true, role: true, deletedAt: true, version: true, passwordHash: true, mustChangePassword: true },
  });
  if (!credentials || credentials.role !== role || credentials.deletedAt !== null || credentials.mustChangePassword !== user.mustChangePassword) {
    throw invalid();
  }
  if (await verify(credentials.passwordHash, password)) throw invalid();
  if (!skipCurrent && !(await verify(credentials.passwordHash, current))) throw invalid();

  const nextHash = await hash(password);
  const updated = await prisma.wedUser.updateMany({
    where: {
      id: user.id, version: credentials.version, passwordHash: credentials.passwordHash, role, deletedAt: null,
      mustChangePassword: user.mustChangePassword,
      ...(user.mustChangePassword ? { temporaryPasswordExpiresAt: { gt: new Date() } } : {}),
    },
    data: { passwordHash: nextHash, mustChangePassword: false, temporaryPasswordExpiresAt: null, version: { increment: 1 } },
  });
  if (updated.count !== 1) throw invalid();

  // Old sessions are invalid after the version bump; drop them and issue a fresh one.
  await revokeAllSessions(user.id);
  await createSession(user.id, credentials.version + 1);
  return { id: user.id, email: user.email, role };
}

export async function logout() {
  const token = await readSessionToken();
  if (token) await revokeSession(token);
}
