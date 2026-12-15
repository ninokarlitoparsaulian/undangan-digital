import { z } from "zod";
import { ok, route } from "@/lib/wedding/http";
import { requireRole } from "@/lib/wedding/auth";
import { listMedia } from "@/lib/wedding/media";

type Context = { params: Promise<{ orderId: string }> };

export const runtime = "nodejs";

export const GET = route(async (_request, context: Context) => {
  const user = await requireRole("CUSTOMER");
  const orderId = z.uuid().parse((await context.params).orderId);
  return ok(await listMedia(user.id, orderId));
});
