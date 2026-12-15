import type { Prisma } from "@prisma/client";
import { z } from "zod";
import { ok, readJson, route } from "@/lib/wedding/http";
import { requireRole } from "@/lib/wedding/auth";
import { draftContent } from "@/lib/wedding/content";
import { readOwnedInvitation, saveDraft } from "@/lib/wedding/invitations";

type Context = { params: Promise<{ orderId: string }> };

const saveBody = z.strictObject({
  expectedVersion: z.number().int().min(0).max(2_147_483_647),
  slug: z.string().max(256),
  content: draftContent,
  musicId: z.uuid().nullable().optional(),
});

export const GET = route(async (_request, context: Context) => {
  const user = await requireRole("CUSTOMER");
  const orderId = z.uuid().parse((await context.params).orderId);
  return ok(await readOwnedInvitation(user.id, orderId));
});

export const PUT = route(async (request, context: Context) => {
  const user = await requireRole("CUSTOMER");
  const orderId = z.uuid().parse((await context.params).orderId);
  const body = await readJson(request, saveBody);
  const content = body.content as unknown as Prisma.InputJsonObject;
  return ok(await saveDraft(user.id, orderId, body.expectedVersion, body.slug, content, body.musicId));
});
