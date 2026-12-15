import { z } from "zod";
import { ok, route } from "@/lib/wedding/http";
import { requireRole } from "@/lib/wedding/auth";
import { downloadUrl } from "@/lib/wedding/media";

type Context = { params: Promise<{ orderId: string; id: string }> };

export const runtime = "nodejs";

export const GET = route(async (_request, context: Context) => {
  const user = await requireRole("CUSTOMER");
  const params = await context.params;
  const url = await downloadUrl(user.id, z.uuid().parse(params.orderId), z.uuid().parse(params.id));
  return ok({ url });
});
