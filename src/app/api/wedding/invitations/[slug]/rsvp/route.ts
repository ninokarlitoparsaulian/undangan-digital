import { z } from "zod";
import { ok, clientIp, readJson, route } from "@/lib/wedding/http";
import { addRsvp } from "@/lib/wedding/invitations";

type Context = { params: Promise<{ slug: string }> };

const slug = z.string().min(3).max(60).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

const guest = z.strictObject({
  name: z.string().trim().min(1).max(60),
  website: z.string().max(256).optional(),
});

const rsvpBody = z.discriminatedUnion("attendance", [
  guest.extend({ attendance: z.literal("HADIR"), guestCount: z.int().min(1).max(10) }),
  guest.extend({ attendance: z.literal("TIDAK_HADIR"), guestCount: z.literal(0) }),
]);

export const POST = route(async (request, context: Context) => {
  const value = slug.parse((await context.params).slug);
  const body = await readJson(request, rsvpBody);
  return ok(await addRsvp(value, clientIp(request), body), 201);
});
