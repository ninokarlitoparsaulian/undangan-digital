import { randomUUID } from "node:crypto";
import { z } from "zod";
import { ok, readJson, route } from "@/lib/wedding/http";
import { requireRole } from "@/lib/wedding/auth";
import { expireInvitation } from "@/lib/wedding/invitations";

type Context = { params: Promise<{ orderId: string }> };

// Manual Expire: admin closes a LIVE invitation permanently.
export const POST = route(async (request, context: Context) => {
  await requireRole("ADMIN");
  const orderId = z.uuid().parse((await context.params).orderId);
  const body = await readJson(request, z.strictObject({ expectedVersion: z.number().int().min(1) }));
  return ok(await expireInvitation(orderId, body.expectedVersion, randomUUID()));
});
