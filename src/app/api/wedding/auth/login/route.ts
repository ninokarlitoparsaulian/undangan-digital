import { z } from "zod";
import { ApiError, ok, readJson, route } from "@/lib/wedding/http";
import { emailSchema } from "@/lib/wedding/identity";
import { createSession } from "@/lib/wedding/session";
import { login, loginRateLimited } from "@/lib/wedding/auth";

const loginBody = z.strictObject({
  email: emailSchema,
  password: z.string().min(1).max(128),
  // Honeypot field: real users leave it empty.
  website: z.string().max(255).default(""),
});

export const POST = route(async (request) => {
  const body = await readJson(request, loginBody);
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

  if (!(await loginRateLimited(ip, body.email))) {
    throw new ApiError(429, "RATE_LIMITED", "Too many login attempts");
  }

  const user = await login(body.email, body.password, body.website);
  await createSession(user.id, user.version);
  return ok({ user: { id: user.id, email: user.email, role: user.role } });
});
