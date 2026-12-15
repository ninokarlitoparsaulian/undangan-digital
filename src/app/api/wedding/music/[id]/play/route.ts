import { NextResponse } from "next/server";
import { z } from "zod";
import { ApiError, route } from "@/lib/wedding/http";
import { playbackUrl } from "@/lib/wedding/music";

type Context = { params: Promise<{ id: string }> };

export const runtime = "nodejs";

// Audio element target: redirects to a short-lived presigned R2 URL.
export const GET = route(async (_request, context: Context) => {
  const id = z.uuid().safeParse((await context.params).id);
  if (!id.success) throw new ApiError(404, "MUSIC_NOT_FOUND", "Track was not found");
  const url = await playbackUrl(id.data);
  return NextResponse.redirect(url, 302);
});
