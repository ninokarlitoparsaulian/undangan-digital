import sanitizeHtml from "sanitize-html";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ApiError } from "./http";
import { themeContent } from "./content";
import { isExpiredByDeadline } from "./deadline";
import { consumeRateLimit, digest } from "./rate-limit";

const reservedSlugs = new Set([
  "admin", "login", "register", "dashboard", "cart", "checkout", "template", "collections", "demo", "api", "assets",
  "static", "_next", "health", "expired", "404", "500", "robots.txt", "sitemap.xml",
]);
const validSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const conflict = () => new ApiError(409, "INVITATION_CONFLICT", "Invitation state or version has changed");
const slugTaken = () => new ApiError(409, "SLUG_TAKEN", "Slug is already in use");

export function validateSlug(slug: string) {
  if (reservedSlugs.has(slug)) throw new ApiError(400, "RESERVED_SLUG", "Slug is reserved");
  if (slug.length < 3 || slug.length > 60 || !validSlug.test(slug)) {
    throw new ApiError(400, "INVALID_SLUG", "Slug must contain 3–60 lowercase letters, digits or hyphens");
  }
}

function cleanText(input: string) {
  const text = sanitizeHtml(input, { allowedTags: [], allowedAttributes: {} }).trim();
  if (!text) throw new ApiError(400, "INVALID_INPUT", "Guest text must contain visible text");
  return text;
}

async function ownedOrder(customerId: string, orderId: string) {
  const order = await prisma.wedOrder.findUnique({ where: { id: orderId } });
  if (!order || order.customerId !== customerId) throw new ApiError(404, "ORDER_NOT_FOUND", "Order was not found");
  return order;
}

async function invitationForOrder(orderId: string) {
  const invitation = await prisma.wedInvitation.findUnique({ where: { orderId } });
  if (!invitation) throw new ApiError(404, "INVITATION_NOT_FOUND", "Invitation was not found");
  return invitation;
}

// Mutations require the expected version; EXPIRED is terminal (410).
function checkMutable(invitation: { status: string; version: number }, expectedVersion: number) {
  if (invitation.status === "EXPIRED") throw new ApiError(410, "INVITATION_EXPIRED", "Invitation has expired");
  if (invitation.version !== expectedVersion) throw conflict();
}

// Publish or expire, updating the order and the invitation atomically and recording the event.
async function transition(
  orderId: string,
  invitationId: string,
  invitationVersion: number,
  target: "LIVE" | "EXPIRED",
  requestId: string,
) {
  return prisma.$transaction(async (tx) => {
    const invitation = await tx.wedInvitation.findUniqueOrThrow({ where: { id: invitationId } });
    if (target === "LIVE" && invitation.musicId) {
      const track = await tx.wedMusicTrack.findUnique({ where: { id: invitation.musicId }, select: { status: true } });
      if (!track || track.status !== "ACTIVE") {
        throw new ApiError(409, "MUSIC_UNAVAILABLE", "Selected music is no longer available");
      }
    }

    const from = target === "LIVE" ? "ASSIGNED" : "LIVE";
    const order = await tx.wedOrder.findUniqueOrThrow({ where: { id: orderId } });
    const orderUpdate = await tx.wedOrder.updateMany({
      where: { id: orderId, version: order.version, status: from },
      data: { status: target, version: { increment: 1 } },
    });
    if (orderUpdate.count !== 1) throw conflict();

    const nextOrderVersion = order.version + 1;
    const now = new Date();
    const invitationUpdate = await tx.wedInvitation.updateMany({
      where: { id: invitationId, version: invitationVersion, status: from },
      data: {
        status: target,
        version: { increment: 1 },
        orderVersion: nextOrderVersion,
        ...(target === "LIVE" ? { publishedAt: now } : { expiredAt: now }),
      },
    });
    if (invitationUpdate.count !== 1) throw conflict();

    await tx.wedOrderStatusEvent.create({
      data: { invitationId, orderVersion: nextOrderVersion, status: target, requestId },
    });
    return tx.wedInvitation.findUniqueOrThrow({ where: { id: invitationId } });
  });
}

export async function readOwnedInvitation(customerId: string, orderId: string) {
  await ownedOrder(customerId, orderId);
  return invitationForOrder(orderId);
}

export async function saveDraft(
  customerId: string,
  orderId: string,
  expectedVersion: number,
  slug: string,
  content: Prisma.InputJsonObject,
  musicId: string | null | undefined,
) {
  const order = await ownedOrder(customerId, orderId);
  const invitation = await prisma.wedInvitation.findUnique({ where: { orderId } });
  if (order.status === "EXPIRED") throw new ApiError(410, "INVITATION_EXPIRED", "Invitation has expired");
  if (invitation) checkMutable(invitation, expectedVersion);
  if (order.status === "LIVE" || invitation?.status === "LIVE") {
    throw new ApiError(409, "INVITATION_LOCKED", "Published invitations cannot be edited");
  }
  if (!invitation && (order.status !== "ASSIGNED" || expectedVersion !== 0)) throw conflict();
  validateSlug(slug);

  try {
    if (!invitation) {
      return await prisma.wedInvitation.create({
        data: {
          orderId: order.id, orderVersion: order.version, themeId: order.themeId, slug, content, musicId: musicId ?? null,
        },
      });
    }
    if (order.status !== "ASSIGNED" || invitation.status !== "ASSIGNED") throw conflict();
    const selected = musicId === undefined ? invitation.musicId : musicId;
    const saved = await prisma.wedInvitation.updateMany({
      where: { id: invitation.id, version: expectedVersion, status: "ASSIGNED" },
      data: { slug, content, musicId: selected, version: { increment: 1 } },
    });
    if (saved.count !== 1) throw conflict();
    return prisma.wedInvitation.findUniqueOrThrow({ where: { id: invitation.id } });
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") throw slugTaken();
    throw error;
  }
}

export async function publishInvitation(customerId: string, orderId: string, expectedVersion: number, requestId: string) {
  const order = await ownedOrder(customerId, orderId);
  const invitation = await invitationForOrder(orderId);
  checkMutable(invitation, expectedVersion);
  if (order.status !== "ASSIGNED" || invitation.status !== "ASSIGNED") throw conflict();
  validateSlug(invitation.slug);
  if (!themeContent.safeParse(invitation.content).success) {
    throw new ApiError(400, "INCOMPLETE_INVITATION", "Invitation content is required for a live invitation");
  }
  return transition(orderId, invitation.id, expectedVersion, "LIVE", requestId);
}

export async function expireInvitation(orderId: string, expectedVersion: number, requestId: string) {
  const invitation = await invitationForOrder(orderId);
  checkMutable(invitation, expectedVersion);
  if (invitation.status !== "LIVE") throw conflict();
  return transition(orderId, invitation.id, expectedVersion, "EXPIRED", requestId);
}

// Cron: expires LIVE invitations whose month-long window has ended.
export async function expireDueInvitations(requestId: string, limit = 50) {
  const candidates = await prisma.wedInvitation.findMany({
    where: { status: "LIVE", publishedAt: { lte: new Date(Date.now() - 31 * 24 * 60 * 60 * 1000) } },
    select: { id: true, orderId: true, version: true, publishedAt: true },
    orderBy: { publishedAt: "asc" },
    take: limit * 2,
  });
  let expired = 0;
  for (const item of candidates) {
    if (expired >= limit) break;
    if (!isExpiredByDeadline(item.publishedAt)) continue;
    try {
      await transition(item.orderId, item.id, item.version, "EXPIRED", requestId);
      expired += 1;
    } catch (error) {
      // A concurrent edit wins; the next run retries.
      if (!(error instanceof ApiError)) throw error;
    }
  }
  return { expired };
}

// Public read: one LIVE invitation by slug. Past the deadline returns 410 even before the cron runs.
export async function readPublicInvitation(slug: string) {
  const invitation = await prisma.wedInvitation.findUnique({ where: { slug } });
  if (!invitation) throw new ApiError(404, "INVITATION_NOT_FOUND", "Invitation was not found");
  if (invitation.status === "EXPIRED" || isExpiredByDeadline(invitation.publishedAt)) {
    throw new ApiError(410, "INVITATION_EXPIRED", "Invitation has expired");
  }
  if (invitation.status !== "LIVE") throw new ApiError(404, "INVITATION_NOT_FOUND", "Invitation was not found");
  return {
    slug: invitation.slug,
    themeId: invitation.themeId,
    content: invitation.content,
    status: invitation.status,
    version: invitation.version,
    musicId: invitation.musicId,
    publishedAt: invitation.publishedAt?.toISOString() ?? null,
  };
}

// Runs `operation` while holding a shared row lock on the LIVE invitation (blocks expiry until commit).
async function withLiveInvitation<T>(
  slug: string,
  operation: (tx: Prisma.TransactionClient, invitationId: string) => Promise<T>,
) {
  return prisma.$transaction(async (tx) => {
    const invitation = await tx.wedInvitation.findUnique({
      where: { slug }, select: { id: true, status: true, publishedAt: true },
    });
    if (!invitation || invitation.status !== "LIVE") {
      throw new ApiError(404, "INVITATION_NOT_FOUND", "Invitation was not found");
    }
    if (isExpiredByDeadline(invitation.publishedAt)) throw new ApiError(410, "INVITATION_EXPIRED", "Invitation has expired");
    const [locked] = await tx.$queryRaw<{ id: string }[]>`
      SELECT id FROM "wed_invitation" WHERE id = ${invitation.id}::uuid AND status = 'LIVE' FOR SHARE
    `;
    if (!locked) throw conflict();
    return operation(tx, locked.id);
  });
}

async function guestLimit(kind: "wish" | "rsvp", slug: string, ip: string, website?: string) {
  if (website?.trim()) throw new ApiError(400, "INVALID_INPUT", "Invalid request input");
  if (!(await consumeRateLimit(`inv:${kind}:${slug}:${digest(ip)}`, 5, 60_000))) {
    throw new ApiError(429, "RATE_LIMITED", "Try again in one minute");
  }
}

const wishFields = { id: true, name: true, message: true, createdAt: true } as const;
const rsvpFields = { id: true, name: true, attendance: true, guestCount: true, createdAt: true } as const;

export async function addWish(slug: string, ip: string, input: { name: string; message: string; website?: string }) {
  await guestLimit("wish", slug, ip, input.website);
  const name = cleanText(input.name);
  const message = cleanText(input.message);
  return withLiveInvitation(slug, (tx, invitationId) =>
    tx.wedGuestWish.create({ data: { invitationId, name, message }, select: wishFields }));
}

export async function addRsvp(slug: string, ip: string, input: {
  name: string; attendance: "HADIR" | "TIDAK_HADIR"; guestCount: number; website?: string;
}) {
  await guestLimit("rsvp", slug, ip, input.website);
  const name = cleanText(input.name);
  return withLiveInvitation(slug, (tx, invitationId) =>
    tx.wedGuestRsvp.create({
      data: { invitationId, name, attendance: input.attendance, guestCount: input.guestCount },
      select: rsvpFields,
    }));
}

export async function publicGuestbook(slug: string, skip: number, take: number) {
  return withLiveInvitation(slug, async (tx, invitationId) => {
    const [wishes, rsvps] = await Promise.all([
      tx.wedGuestWish.findMany({
        where: { invitationId }, select: wishFields, orderBy: [{ createdAt: "desc" }, { id: "desc" }], skip, take,
      }),
      tx.wedGuestRsvp.groupBy({
        by: ["attendance"], where: { invitationId }, _count: { _all: true }, _sum: { guestCount: true },
      }),
    ]);
    return {
      wishes,
      attendance: {
        attending: rsvps.find((r) => r.attendance === "HADIR")?._sum.guestCount ?? 0,
        declined: rsvps.find((r) => r.attendance === "TIDAK_HADIR")?._count._all ?? 0,
      },
    };
  });
}

// Owner-only: response counts and detail lists for the customer's invitation.
export async function responseCounts(customerId: string, orderId: string) {
  const invitation = await readOwnedInvitation(customerId, orderId);
  const where = { invitationId: invitation.id };
  const [wishes, rsvps] = await Promise.all([prisma.wedGuestWish.count({ where }), prisma.wedGuestRsvp.count({ where })]);
  return { wishes, rsvps };
}

export async function responses(customerId: string, orderId: string, skip: number, take: number) {
  const invitation = await readOwnedInvitation(customerId, orderId);
  const where = { invitationId: invitation.id };
  const order: Prisma.SortOrder = "desc";
  const [wishes, rsvps] = await Promise.all([
    prisma.wedGuestWish.findMany({ where, select: wishFields, orderBy: [{ createdAt: order }, { id: order }], skip, take }),
    prisma.wedGuestRsvp.findMany({ where, select: rsvpFields, orderBy: [{ createdAt: order }, { id: order }], skip, take }),
  ]);
  return { wishes, rsvps };
}

export async function monitorInvitation(orderId: string) {
  const { slug, status, version, publishedAt, expiredAt } = await invitationForOrder(orderId);
  return { slug, status, version, publishedAt, expiredAt };
}
