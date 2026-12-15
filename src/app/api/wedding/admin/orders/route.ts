import { z } from "zod";
import { ok, readJson, route } from "@/lib/wedding/http";
import { requireRole } from "@/lib/wedding/auth";
import { assignOrder } from "@/lib/wedding/orders";

const themeId = z.string().min(1).max(128).regex(/^[A-Za-z0-9][A-Za-z0-9_-]*$/);

export const POST = route(async (request) => {
  await requireRole("ADMIN");
  const body = await readJson(request, z.strictObject({ customerId: z.uuid(), themeId }));
  return ok(await assignOrder(body.customerId, body.themeId), 201);
});
