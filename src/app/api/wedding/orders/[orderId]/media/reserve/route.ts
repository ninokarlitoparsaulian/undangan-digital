import { z } from "zod";
import { ok, readJson, route } from "@/lib/wedding/http";
import { requireRole } from "@/lib/wedding/auth";
import { reserveUpload } from "@/lib/wedding/media";

type Context = { params: Promise<{ orderId: string }> };

export const runtime = "nodejs";

// Step 1: reserve a slot and get a presigned PUT URL for direct upload to R2.
export const POST = route(async (request, context: Context) => {
  const user = await requireRole("CUSTOMER");
  const orderId = z.uuid().parse((await context.params).orderId);
  const body = await readJson(request, z.strictObject({
    contentType: z.string().max(64),
    sizeBytes: z.number().int().min(1).max(50 * 1024 * 1024),
  }));
  return ok(await reserveUpload(user.id, orderId, body.contentType, body.sizeBytes), 201);
});
