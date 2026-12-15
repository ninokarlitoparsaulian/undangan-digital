"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Prisma } from "@prisma/client";
import { ApiError } from "@/lib/wedding/http";
import { currentUser } from "@/lib/wedding/guard";
import { draftContent } from "@/lib/wedding/content";
import { listMedia } from "@/lib/wedding/media";
import { publishInvitation, saveDraft } from "@/lib/wedding/invitations";
import type { FormState } from "../../actions";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function readEvent(data: FormData, prefix: string) {
  const get = (suffix: string) => String(data.get(`${prefix}${suffix}`) ?? "").trim();
  return {
    title: get("Title"), date: get("Date"), time: get("Time"),
    venue: get("Venue"), address: get("Address"), mapsUrl: get("MapsUrl"),
  };
}

export async function saveInvitationAction(orderId: string, _prev: FormState, data: FormData): Promise<FormState> {
  const user = await currentUser("CUSTOMER");
  if (!uuid.test(orderId)) return { error: "Pesanan tidak valid." };
  const expectedVersion = Number(data.get("expectedVersion"));
  if (!Number.isInteger(expectedVersion) || expectedVersion < 0) return { error: "Versi tidak valid. Muat ulang halaman." };
  const musicRaw = String(data.get("musicId") ?? "");
  const musicId = musicRaw === "" ? null : uuid.test(musicRaw) ? musicRaw : undefined;
  if (musicId === undefined) return { error: "Pilihan musik tidak valid." };

  const media = (await listMedia(user.id, orderId)).filter((m) => m.status === "ATTACHED");
  const portrait = (field: string) => {
    const id = String(data.get(field) ?? "");
    if (!id) return undefined;
    const asset = media.find((m) => m.id === id && m.kind === "PHOTO");
    if (!asset) return "missing";
    return asset.processed ? id : "processing";
  };
  const roles = { coverPhoto: portrait("coverPhoto"), groomPhoto: portrait("groomPhoto"), bridePhoto: portrait("bridePhoto") };
  if (Object.values(roles).includes("missing")) return { error: "Foto yang dipilih belum tersedia. Muat ulang media, lalu simpan kembali." };
  if (Object.values(roles).includes("processing")) return { error: "Foto sampul atau mempelai masih diproses. Tunggu, lalu simpan kembali." };

  const second = readEvent(data, "second");
  const raw = {
    bride: String(data.get("bride") ?? "").trim(),
    groom: String(data.get("groom") ?? "").trim(),
    story: String(data.get("story") ?? "").trim(),
    welcome: String(data.get("welcome") ?? "").trim() || undefined,
    prayer: String(data.get("prayer") ?? "").trim() || undefined,
    verse: {
      text: String(data.get("verseText") ?? "").trim(),
      translation: String(data.get("verseTranslation") ?? "").trim(),
      source: String(data.get("verseSource") ?? "").trim(),
    },
    ...Object.fromEntries(Object.entries(roles).filter(([, v]) => v && v !== "missing" && v !== "processing").map(([k, v]) => [k, v])),
    family: {
      brideFather: String(data.get("brideFather") ?? "").trim(), brideMother: String(data.get("brideMother") ?? "").trim(),
      brideChildOrder: String(data.get("brideChildOrder") ?? "").trim(),
      groomFather: String(data.get("groomFather") ?? "").trim(), groomMother: String(data.get("groomMother") ?? "").trim(),
      groomChildOrder: String(data.get("groomChildOrder") ?? "").trim(),
    },
    events: [readEvent(data, "first"), ...(Object.values(second).some(Boolean) ? [second] : [])],
    gift: { bank: String(data.get("bank") ?? "").trim(), account: String(data.get("account") ?? "").trim(), holder: String(data.get("holder") ?? "").trim() },
    media: media.map(({ id, kind }) => ({ id, kind })),
  };
  const parsed = draftContent.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues.find((i) => i.code === "custom");
    return { error: issue?.message ?? "Periksa kembali detail undangan." };
  }
  const slug = String(data.get("slug") ?? "").trim().toLowerCase();
  try {
    await saveDraft(user.id, orderId, expectedVersion, slug, parsed.data as unknown as Prisma.InputJsonObject, musicId);
  } catch (error) {
    if (error instanceof ApiError) return { error: error.message };
    throw error;
  }
  revalidatePath(`/wedding/dashboard/${orderId}`);
  return { error: undefined };
}

export async function publishAction(orderId: string, expectedVersion: number) {
  const user = await currentUser("CUSTOMER");
  if (!uuid.test(orderId)) redirect("/wedding/dashboard");
  try {
    await publishInvitation(user.id, orderId, expectedVersion, randomUUID());
  } catch (error) {
    if (error instanceof ApiError) redirect(`/wedding/dashboard/${orderId}?error=${encodeURIComponent(error.code)}`);
    throw error;
  }
  revalidatePath(`/wedding/dashboard/${orderId}`);
  redirect(`/wedding/dashboard/${orderId}?tersimpan=live`);
}

export async function publishFromForm(orderId: string, data: FormData) {
  return publishAction(orderId, Number(data.get("expectedVersion")));
}
