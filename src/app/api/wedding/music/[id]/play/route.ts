import { z } from "zod";
import { ok, route } from "@/lib/wedding/http";
import { playbackUrl } from "@/lib/wedding/music";

type Context = { params: Promise<{ id: string }> };

export const runtime = "nodejs";

// Public playback URL for a track used by a live invitation (BLOCKED tracks return 404).
export const GET = route(async (_request, context: Context) => {
  const id = z.uuid().parse((await context.params).id);
  return ok({ url: await playbackUrl(id) });
});
