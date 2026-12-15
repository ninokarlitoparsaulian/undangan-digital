import { z } from "zod";
import { ok, readJson, route } from "@/lib/wedding/http";
import { emailSchema } from "@/lib/wedding/identity";
import { requireRole } from "@/lib/wedding/auth";
import { createCustomer, listCustomers } from "@/lib/wedding/users";

export const GET = route(async () => {
  await requireRole("ADMIN");
  return ok(await listCustomers());
});

// Returns the temporary credential once; the customer must change it on first login.
export const POST = route(async (request) => {
  await requireRole("ADMIN");
  const body = await readJson(request, z.strictObject({ email: emailSchema }));
  return ok(await createCustomer(body.email), 201);
});
