import { ok, route } from "@/lib/wedding/http";
import { logout } from "@/lib/wedding/auth";
import { clearSessionCookie } from "@/lib/wedding/session";

export const POST = route(async () => {
  await logout();
  await clearSessionCookie();
  return ok(null);
});
