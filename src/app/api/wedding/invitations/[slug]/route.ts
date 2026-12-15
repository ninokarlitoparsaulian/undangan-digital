import { z } from "zod";
import { ok, route } from "@/lib/wedding/http";
import { readPublicInvitation } from "@/lib/wedding/invitations";

type Context = { params: Promise<{ slug: string }> };

const slug = z.string().min(3).max(60).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

// Public read of a LIVE invitation. Non-LIVE or expired invitations return 404 / 410.
export const GET = route(async (_request, context: Context) => {
  const value = slug.parse((await context.params).slug);
  return ok(await readPublicInvitation(value));
});
