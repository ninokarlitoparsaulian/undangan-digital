import { NextResponse } from "next/server";
import { z } from "zod";
import { route } from "@/lib/wedding/http";
import { publicMediaUrl } from "@/lib/wedding/media";

export const runtime = "nodejs";

type Context = { params: Promise<{ slug: string; id: string }> };

export const GET = route(async (_request: Request, context: Context) => {
  const { slug, id } = await context.params;
  const mediaId = z.uuid().parse(id);
  const url = await publicMediaUrl(slug, mediaId);
  return NextResponse.redirect(url, { status: 302, headers: { "Cache-Control": "no-store" } });
});
