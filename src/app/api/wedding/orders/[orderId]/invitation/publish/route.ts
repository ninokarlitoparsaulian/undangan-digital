import { randomUUID } from "node:crypto";
import { z } from "zod";
import { ok, readJson, route } from "@/lib/wedding/http";
import { requireRole } from "@/lib/wedding/auth";
import { publishInvitation } from "@/lib/wedding/invitations";

type Context = { params: Promise<{ orderId: string }> };

export const POST = route(async (request, context: Context) => {
  const user = await requireRole("CUSTOMER");
  const orderId = z.uuid().parse((await context.params).orderId);
  const body = await readJson(request, z.strictObject({ expectedVersion: z.number().int().min(1) }));
  return ok(await publishInvitation(user.id, orderId, body.expectedVersion, randomUUID()));
});
