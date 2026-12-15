import { z } from "zod";
import { ok, route } from "@/lib/wedding/http";
import { requireRole } from "@/lib/wedding/auth";
import { monitorInvitation } from "@/lib/wedding/invitations";

type Context = { params: Promise<{ orderId: string }> };

export const GET = route(async (_request, context: Context) => {
  await requireRole("ADMIN");
  const orderId = z.uuid().parse((await context.params).orderId);
  return ok(await monitorInvitation(orderId));
});
