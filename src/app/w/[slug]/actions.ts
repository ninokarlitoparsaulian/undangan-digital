"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { addRsvp, addWish } from "@/lib/wedding/invitations";
import { normalizeGuestName } from "@/lib/wedding/guest-name";

const slugSyntax = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

async function clientIp() {
  return (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

const guestName = z.string().transform(normalizeGuestName).pipe(z.string().min(1).max(60));

// Form actions: invalid input returns silently to the same page (MVP); API errors are rethrown.
export async function sendWish(slug: string, data: FormData) {
  if (!slugSyntax.test(slug)) return;
  const name = guestName.safeParse(String(data.get("name") ?? ""));
  const message = z.string().trim().min(1).max(500).safeParse(String(data.get("message") ?? ""));
  if (!name.success || !message.success) return;
  await addWish(slug, await clientIp(), {
    name: name.data, message: message.data, website: String(data.get("website") ?? ""),
  });
  revalidatePath(`/w/${slug}`);
}

export async function sendRsvp(slug: string, data: FormData) {
  if (!slugSyntax.test(slug)) return;
  const name = guestName.safeParse(String(data.get("name") ?? ""));
  const attendance = data.get("attendance");
  if (!name.success || (attendance !== "HADIR" && attendance !== "TIDAK_HADIR")) return;
  const count = attendance === "HADIR" ? Number(data.get("guestCount")) : 0;
  if (attendance === "HADIR" && (!Number.isInteger(count) || count < 1 || count > 10)) return;
  await addRsvp(slug, await clientIp(), {
    name: name.data, attendance, guestCount: count, website: String(data.get("website") ?? ""),
  });
  revalidatePath(`/w/${slug}`);
}
