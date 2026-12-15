import { z } from "zod";
import { ok, readJson, route } from "@/lib/wedding/http";
import { requireRole } from "@/lib/wedding/auth";
import { listTracks, reserveTrack } from "@/lib/wedding/music";

export const runtime = "nodejs";

export const GET = route(async () => {
  await requireRole("ADMIN");
  return ok(await listTracks());
});

// Step 1 of upload: reserve a track and get a presigned PUT URL.
export const POST = route(async (request) => {
  await requireRole("ADMIN");
  const body = await readJson(request, z.strictObject({
    title: z.string().trim().min(1).max(120),
    license: z.string().trim().min(1).max(500),
    sizeBytes: z.number().int().min(1),
  }));
  return ok(await reserveTrack(body.title, body.license, body.sizeBytes), 201);
});
