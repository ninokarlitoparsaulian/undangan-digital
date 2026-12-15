import { z } from "zod";
import { ok, readJson, route } from "@/lib/wedding/http";
import { requireRole } from "@/lib/wedding/auth";
import { changeThemeAvailability } from "@/lib/wedding/orders";

const themeIdParam = z.string().min(1).max(128).regex(/^[A-Za-z0-9][A-Za-z0-9_-]*$/);

type Context = { params: Promise<{ themeId: string }> };

export const PATCH = route(async (request, context: Context) => {
  await requireRole("ADMIN");
  const themeId = themeIdParam.parse((await context.params).themeId);
  const body = await readJson(request, z.strictObject({
    expectedVersion: z.number().int().min(1).max(2_147_483_647),
    active: z.boolean(),
  }));
  return ok(await changeThemeAvailability(themeId, body.expectedVersion, body.active));
});
