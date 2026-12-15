import { z } from "zod";
import { ok, readJson, route } from "@/lib/wedding/http";
import { authenticate, changePassword } from "@/lib/wedding/auth";
import { newPasswordSchema } from "@/lib/wedding/identity";

const passwordBody = z.strictObject({
  current: z.string().max(128),
  password: newPasswordSchema,
  confirmation: newPasswordSchema,
});

// Changes the signed-in user's password. The role decides the rules (admin vs customer).
export const POST = route(async (request) => {
  const body = await readJson(request, passwordBody);
  const user = await authenticate(true);
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const result = await changePassword(user.role, body.current, body.password, body.confirmation, ip);
  return ok({ user: result });
});
