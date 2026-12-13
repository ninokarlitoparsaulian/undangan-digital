import type { BackdropOrderStatus } from "@prisma/client";

/** Mumtaz Project (rekanan backdrop). Override with BACKDROP_WHATSAPP / NEXT_PUBLIC_BACKDROP_WHATSAPP if the number changes. */
export const BACKDROP_PARTNER = {
  name: "Mumtaz Project",
  instagram: "https://www.instagram.com/mumtazproject_backdrop/",
  whatsapp: (process.env.NEXT_PUBLIC_BACKDROP_WHATSAPP || "6282213403152").replace(/\D/g, ""),
  area: "Jakarta, Tangerang, Tangsel & sekitarnya (Jabodetabek)",
};

export const EVENT_TYPES = ["Akad / Pernikahan", "Resepsi", "Lamaran / Engagement", "Ulang tahun", "Tasyakuran / Aqiqah", "Corporate / Kantor", "Lainnya"] as const;

export const ORDER_STATUS_LABEL: Record<BackdropOrderStatus, string> = {
  NEW: "Baru",
  CONTACTED: "Sudah dihubungi",
  CONFIRMED: "Terkonfirmasi",
  DONE: "Selesai",
  CANCELLED: "Dibatalkan",
};

export function rupiah(n: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);
}

export function partnerWhatsappLink(text: string) {
  return `https://wa.me/${BACKDROP_PARTNER.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function orderWhatsappText(order: { code: string; name: string; eventType: string; eventDate: string | Date; location: string; packageName?: string | null; notes?: string | null }) {
  const date = new Date(order.eventDate).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" });
  return [
    `Halo ${BACKDROP_PARTNER.name}, saya ingin pesan backdrop lewat TemuHari.`,
    ``,
    `Kode pesanan: ${order.code}`,
    `Nama: ${order.name}`,
    order.packageName ? `Paket: ${order.packageName}` : null,
    `Acara: ${order.eventType}`,
    `Tanggal: ${date}`,
    `Lokasi: ${order.location}`,
    order.notes ? `Catatan: ${order.notes}` : null,
    ``,
    `Mohon info ketersediaan dan pricelist-nya. Terima kasih.`,
  ].filter(line => line !== null).join("\n");
}
