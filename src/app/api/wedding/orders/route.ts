import { ok, route } from "@/lib/wedding/http";
import { requireRole } from "@/lib/wedding/auth";
import { ordersForCustomer } from "@/lib/wedding/orders";

export const GET = route(async () => {
  const user = await requireRole("CUSTOMER");
  return ok(await ordersForCustomer(user.id));
});
