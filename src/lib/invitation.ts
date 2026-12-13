import { prisma } from "@/lib/prisma";

export type EventData = {
  partnerOne: string;
  partnerTwo: string;
  partnerOneParents: string;
  partnerTwoParents: string;
  eventDate: string;
  eventTime: string;
  ceremonyTime: string;
  venue: string;
  address: string;
  mapsUrl: string;
  story: string;
  greeting: string;
  coverImage: string;
};

export const EVENT_FIELD_LIMITS: Record<keyof EventData, number> = {
  partnerOne: 80,
  partnerTwo: 80,
  partnerOneParents: 160,
  partnerTwoParents: 160,
  eventDate: 30,
  eventTime: 40,
  ceremonyTime: 40,
  venue: 160,
  address: 250,
  mapsUrl: 500,
  story: 1500,
  greeting: 1000,
  coverImage: 500,
};

export function clean(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/** Read stored JSON safely, filling missing fields with empty strings. */
export function readEventData(raw: unknown): EventData {
  const source = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const result = {} as EventData;
  for (const key of Object.keys(EVENT_FIELD_LIMITS) as (keyof EventData)[]) {
    result[key] = clean(source[key], EVENT_FIELD_LIMITS[key]);
  }
  return result;
}

/** Only allow http(s) URLs so user content cannot inject javascript: links. */
export function safeHttpUrl(value: string) {
  if (!value) return "";
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : "";
  } catch {
    return "";
  }
}

export function validateEventData(data: EventData): string | null {
  if (data.partnerOne.length < 2 || data.partnerTwo.length < 2) return "Isi nama kedua mempelai (minimal 2 karakter).";
  if (!data.eventDate || Number.isNaN(Date.parse(data.eventDate))) return "Tanggal acara tidak valid.";
  if (!data.venue) return "Lokasi acara wajib diisi.";
  if (data.mapsUrl && !safeHttpUrl(data.mapsUrl)) return "Tautan peta harus diawali https://.";
  if (data.coverImage && !safeHttpUrl(data.coverImage)) return "Tautan foto sampul harus diawali https://.";
  return null;
}

export function formatEventDate(value: string, style: "long" | "dots" = "long") {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  if (style === "dots") {
    const dd = String(date.getDate()).padStart(2, "0");
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    return `${dd} . ${mm} . ${date.getFullYear()}`;
  }
  return new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(date);
}

/** Returns the invitation only if it belongs to the given user. */
export function findOwnedInvitation(id: string, ownerId: string) {
  return prisma.invitation.findFirst({ where: { id, ownerId }, select: { id: true, slug: true } });
}
