import { randomBytes } from "node:crypto";
import { hash } from "@node-rs/argon2";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ApiError } from "./http";
import { revokeAllSessions } from "./session";

const TEMP_PASSWORD_MS = 24 * 60 * 60 * 1000;

const userSelect = { id: true, email: true, role: true, deletedAt: true, version: true } as const;

function toUser(user: { id: string; email: string; role: string; deletedAt: Date | null; version: number }) {
  return { id: user.id, email: user.email, role: user.role, version: user.version, active: user.deletedAt === null };
}

export function listCustomers() {
  return prisma.wedUser.findMany({ where: { role: "CUSTOMER" }, orderBy: { email: "asc" }, select: userSelect })
    .then((users) => users.map(toUser));
}

export async function createCustomer(email: string) {
  const credential = randomBytes(32).toString("hex");
  try {
    const user = await prisma.wedUser.create({
      data: {
        email,
        passwordHash: await hash(credential),
        role: "CUSTOMER",
        mustChangePassword: true,
        temporaryPasswordExpiresAt: new Date(Date.now() + TEMP_PASSWORD_MS),
      },
      select: userSelect,
    });
    return { ...toUser(user), credential };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new ApiError(409, "EMAIL_IN_USE", "Email is already in use");
    }
    throw error;
  }
}

// Optimistic concurrency: every mutation must name the version it read.
export async function updateCustomer(
  id: string,
  expectedVersion: number,
  action: "activate" | "deactivate" | "reset-password",
) {
  const conflict = () => new ApiError(409, "USER_UPDATE_CONFLICT", "Customer state or version has changed");
  const base = { id, role: "CUSTOMER" as const, version: expectedVersion };

  if (action === "reset-password") {
    const credential = randomBytes(32).toString("hex");
    const result = await prisma.wedUser.updateMany({
      where: { ...base, deletedAt: null },
      data: {
        passwordHash: await hash(credential),
        mustChangePassword: true,
        temporaryPasswordExpiresAt: new Date(Date.now() + TEMP_PASSWORD_MS),
        version: { increment: 1 },
      },
    });
    if (result.count !== 1) throw conflict();
    await revokeAllSessions(id);
    const user = await prisma.wedUser.findUniqueOrThrow({ where: { id }, select: userSelect });
    return { ...toUser(user), credential };
  }

  const deactivating = action === "deactivate";
  const result = await prisma.wedUser.updateMany({
    where: { ...base, deletedAt: deactivating ? null : { not: null } },
    data: { deletedAt: deactivating ? new Date() : null, version: { increment: 1 } },
  });
  if (result.count !== 1) throw conflict();
  if (deactivating) await revokeAllSessions(id);
  const user = await prisma.wedUser.findUniqueOrThrow({ where: { id }, select: userSelect });
  return toUser(user);
}
