import { ok, route } from "@/lib/wedding/http";
import { requireRole } from "@/lib/wedding/auth";
import { listThemes } from "@/lib/wedding/orders";

export const GET = route(async () => {
  await requireRole("ADMIN");
  return ok(await listThemes());
});
