import { z } from "zod";
import { ok, pagination, route } from "@/lib/wedding/http";
import { requireRole } from "@/lib/wedding/auth";
import { responses } from "@/lib/wedding/invitations";

type Context = { params: Promise<{ orderId: string }> };

export const GET = route(async (request, context: Context) => {
  const user = await requireRole("CUSTOMER");
  const orderId = z.uuid().parse((await context.params).orderId);
  const { skip, take } = pagination(request.url);
  return ok(await responses(user.id, orderId, skip, take));
});
