import { z } from "zod";
import { ok, route } from "@/lib/wedding/http";
import { requireRole } from "@/lib/wedding/auth";
import { confirmTrack } from "@/lib/wedding/music";

type Context = { params: Promise<{ id: string }> };

export const runtime = "nodejs";

// Step 2 of upload: validate the stored MP3 and mark it DRAFT.
export const POST = route(async (_request, context: Context) => {
  await requireRole("ADMIN");
  const id = z.uuid().parse((await context.params).id);
  const track = await confirmTrack(id);
  return ok({ id: track.id, status: track.status });
});
