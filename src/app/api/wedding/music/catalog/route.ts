import { ok, route } from "@/lib/wedding/http";
import { requireRole } from "@/lib/wedding/auth";
import { activeCatalog } from "@/lib/wedding/music";

export const runtime = "nodejs";

// Customers pick from ACTIVE tracks when editing their invitation.
export const GET = route(async () => {
  await requireRole("CUSTOMER");
  return ok(await activeCatalog());
});
