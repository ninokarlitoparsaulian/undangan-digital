import { ApiError, ok, route } from "@/lib/wedding/http";
import { runMediaJobs } from "@/lib/wedding/media";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Retries media processing jobs that did not finish in the request that confirmed them.
export const GET = route(async (request) => {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    throw new ApiError(401, "UNAUTHENTICATED", "A valid cron credential is required");
  }
  return ok(await runMediaJobs());
});
