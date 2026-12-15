// One calendar month from publication, measured in WIB (UTC+07:00) and keeping the local time.
const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

export function invitationDeadline(publishedAt: Date): Date {
  const local = new Date(publishedAt.getTime() + WIB_OFFSET_MS);
  const day = local.getUTCDate();
  local.setUTCDate(1);
  local.setUTCMonth(local.getUTCMonth() + 1);
  const lastDay = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth() + 1, 0)).getUTCDate();
  local.setUTCDate(Math.min(day, lastDay));
  return new Date(local.getTime() - WIB_OFFSET_MS);
}

export function isExpiredByDeadline(publishedAt: Date | null, now = new Date()) {
  return publishedAt !== null && invitationDeadline(publishedAt).getTime() <= now.getTime();
}
