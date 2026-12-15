import { randomUUID } from "node:crypto";
import { ApiError, ok, route } from "@/lib/wedding/http";
import { expireDueInvitations } from "@/lib/wedding/invitations";

// Vercel Cron sends `Authorization: Bearer $CRON_SECRET`. Other callers are rejected.
export const GET = route(async (request) => {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    throw new ApiError(401, "UNAUTHENTICATED", "A valid cron credential is required");
  }
  return ok(await expireDueInvitations(randomUUID()));
});

export const dynamic = "force-dynamic";
