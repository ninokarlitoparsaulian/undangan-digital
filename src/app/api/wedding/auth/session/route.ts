import { ok, route } from "@/lib/wedding/http";
import { authenticate } from "@/lib/wedding/auth";

export const GET = route(async () => {
  const user = await authenticate();
  return ok({ id: user.id, email: user.email, role: user.role });
});
