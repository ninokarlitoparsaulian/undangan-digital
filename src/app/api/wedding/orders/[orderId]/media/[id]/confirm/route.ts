import { z } from "zod";
import { ok, route } from "@/lib/wedding/http";
import { requireRole } from "@/lib/wedding/auth";
import { confirmUpload } from "@/lib/wedding/media";

type Context = { params: Promise<{ orderId: string; id: string }> };

export const runtime = "nodejs";

// Step 2: after the browser PUTs the file, validate it and start processing.
export const POST = route(async (_request, context: Context) => {
  const user = await requireRole("CUSTOMER");
  const params = await context.params;
  const orderId = z.uuid().parse(params.orderId);
  const id = z.uuid().parse(params.id);
  const asset = await confirmUpload(user.id, orderId, id);
  return ok({ id: asset.id, kind: asset.kind, status: asset.status, processed: asset.processedAt !== null });
});
