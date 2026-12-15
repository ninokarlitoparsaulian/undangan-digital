import { createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";

export function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

// Fixed-window counter in Postgres (replaces the Redis sorted-set limiter).
// Returns true while the count inside the current window is within `limit`.
export async function consumeRateLimit(key: string, limit: number, windowMs: number): Promise<boolean> {
  const now = new Date();
  const windowEnd = new Date(now.getTime() + windowMs);
  const rows = await prisma.$queryRaw<{ count: number }[]>`
    INSERT INTO wed_rate_limit (key, count, "windowEnd")
    VALUES (${key}, 1, ${windowEnd})
    ON CONFLICT (key) DO UPDATE SET
      count = CASE WHEN wed_rate_limit."windowEnd" <= ${now} THEN 1 ELSE wed_rate_limit.count + 1 END,
      "windowEnd" = CASE WHEN wed_rate_limit."windowEnd" <= ${now} THEN ${windowEnd} ELSE wed_rate_limit."windowEnd" END
    RETURNING count`;
  return Number(rows[0]?.count ?? 0) <= limit;
}
