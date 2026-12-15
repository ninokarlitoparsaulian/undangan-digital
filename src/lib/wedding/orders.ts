import { prisma } from "@/lib/prisma";
import { ApiError } from "./http";

const newestFirst = [{ createdAt: "desc" as const }, { id: "desc" as const }];

// Creates an order for an active customer on an active theme. A shared row lock on the
// theme prevents it from being deactivated until this transaction commits.
export async function assignOrder(customerId: string, themeId: string) {
  const customer = await prisma.wedUser.findFirst({
    where: { id: customerId, role: "CUSTOMER", deletedAt: null },
    select: { id: true },
  });
  if (!customer) throw new ApiError(404, "CUSTOMER_NOT_FOUND", "Active customer account was not found");

  return prisma.$transaction(async (tx) => {
    const [theme] = await tx.$queryRaw<{ active: boolean }[]>`
      SELECT "active" FROM "wed_theme_availability" WHERE "themeId" = ${themeId} FOR SHARE
    `;
    if (!theme) throw new ApiError(400, "INVALID_THEME", "Theme is not registered");
    if (!theme.active) throw new ApiError(409, "THEME_INACTIVE", "Theme is not available for new orders");
    return tx.wedOrder.create({ data: { customerId, themeId } });
  });
}

export async function listThemes() {
  const [themes, usage] = await Promise.all([
    prisma.wedThemeAvailability.findMany({ orderBy: { themeId: "asc" } }),
    prisma.wedOrder.groupBy({
      by: ["themeId", "status"],
      where: { status: { in: ["ASSIGNED", "LIVE"] } },
      _count: { _all: true },
    }),
  ]);
  return themes.map((theme) => ({
    ...theme,
    draftCount: usage.find((u) => u.themeId === theme.themeId && u.status === "ASSIGNED")?._count._all ?? 0,
    liveCount: usage.find((u) => u.themeId === theme.themeId && u.status === "LIVE")?._count._all ?? 0,
  }));
}

export async function changeThemeAvailability(themeId: string, expectedVersion: number, active: boolean) {
  return prisma.$transaction(async (tx) => {
    // FOR UPDATE serializes status changes with new assignments.
    const [current] = await tx.$queryRaw<{ version: number; active: boolean }[]>`
      SELECT "version", "active" FROM "wed_theme_availability" WHERE "themeId" = ${themeId} FOR UPDATE
    `;
    if (!current) throw new ApiError(404, "THEME_NOT_FOUND", "Theme does not exist");
    if (current.version !== expectedVersion || current.active === active) {
      throw new ApiError(409, "THEME_CONFLICT", "Theme status has changed; reload and retry");
    }
    if (!active) {
      const inUse = await tx.wedOrder.count({ where: { themeId, status: { in: ["ASSIGNED", "LIVE"] } } });
      if (inUse > 0) throw new ApiError(409, "THEME_IN_USE", "Theme has draft or live orders and cannot be disabled");
    }
    const updated = await tx.wedThemeAvailability.updateMany({
      where: { themeId, version: expectedVersion },
      data: { active, version: { increment: 1 } },
    });
    if (updated.count !== 1) throw new ApiError(409, "THEME_CONFLICT", "Theme status has changed");
    return tx.wedThemeAvailability.findUniqueOrThrow({ where: { themeId } });
  });
}

export function pendingOrders() {
  return prisma.wedOrder.findMany({ where: { status: "ASSIGNED" }, orderBy: newestFirst });
}

export function ordersForCustomer(customerId: string) {
  return prisma.wedOrder.findMany({ where: { customerId }, orderBy: newestFirst });
}

export function expiredOrdersForCustomer(customerId: string) {
  return prisma.wedOrder.findMany({
    where: { customerId, status: "EXPIRED" },
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
  });
}

export async function monitoring() {
  const [customers, orders] = await Promise.all([
    prisma.wedUser.findMany({
      where: { role: "CUSTOMER" }, orderBy: { email: "asc" }, select: { id: true, email: true, deletedAt: true },
    }),
    prisma.wedOrder.findMany({ orderBy: newestFirst, include: { invitation: { select: { status: true } } } }),
  ]);
  return {
    customers: customers.map(({ id, email, deletedAt }) => ({ id, email, active: deletedAt === null })),
    activeOrders: orders.filter(({ status }) => status !== "EXPIRED"),
    expiredOrders: orders.filter(({ status }) => status === "EXPIRED"),
    invitationStatuses: orders.map(({ id, invitation }) => ({ orderId: id, status: invitation?.status ?? null })),
  };
}
