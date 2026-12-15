import { z } from "zod";
import { ok, clientIp, pagination, readJson, route } from "@/lib/wedding/http";
import { addWish, publicGuestbook } from "@/lib/wedding/invitations";

type Context = { params: Promise<{ slug: string }> };

const slug = z.string().min(3).max(60).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

const wishBody = z.strictObject({
  name: z.string().trim().min(1).max(60),
  message: z.string().trim().min(1).max(500),
  website: z.string().max(256).optional(),
});

export const GET = route(async (request, context: Context) => {
  const value = slug.parse((await context.params).slug);
  const { skip, take } = pagination(request.url);
  return ok(await publicGuestbook(value, skip, take));
});

export const POST = route(async (request, context: Context) => {
  const value = slug.parse((await context.params).slug);
  const body = await readJson(request, wishBody);
  return ok(await addWish(value, clientIp(request), body), 201);
});
