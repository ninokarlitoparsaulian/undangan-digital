import { z } from "zod";
import { ok, readJson, route } from "@/lib/wedding/http";
import { requireRole } from "@/lib/wedding/auth";
import { updateCustomer } from "@/lib/wedding/users";

const actionBody = z.strictObject({
  expectedVersion: z.number().int().positive(),
  action: z.enum(["activate", "deactivate", "reset-password"]),
});

type Context = { params: Promise<{ id: string }> };

export const PATCH = route(async (request, context: Context) => {
  await requireRole("ADMIN");
  const { id } = await context.params;
  const body = await readJson(request, actionBody);
  return ok(await updateCustomer(id, body.expectedVersion, body.action));
});
