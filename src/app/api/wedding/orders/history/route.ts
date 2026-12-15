import { ok, route } from "@/lib/wedding/http";
import { requireRole } from "@/lib/wedding/auth";
import { expiredOrdersForCustomer } from "@/lib/wedding/orders";

export const GET = route(async () => {
  const user = await requireRole("CUSTOMER");
  return ok(await expiredOrdersForCustomer(user.id));
});
