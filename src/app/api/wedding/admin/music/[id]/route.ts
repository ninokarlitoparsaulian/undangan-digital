import { z } from "zod";
import { ok, readJson, route } from "@/lib/wedding/http";
import { requireRole } from "@/lib/wedding/auth";
import { setTrackStatus } from "@/lib/wedding/music";

type Context = { params: Promise<{ id: string }> };

export const runtime = "nodejs";

export const PATCH = route(async (request, context: Context) => {
  await requireRole("ADMIN");
  const id = z.uuid().parse((await context.params).id);
  const body = await readJson(request, z.strictObject({ status: z.enum(["ACTIVE", "ARCHIVED", "BLOCKED"]) }));
  const track = await setTrackStatus(id, body.status);
  return ok({ id: track.id, status: track.status });
});
