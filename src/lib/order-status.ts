// Status, label, dan format pesanan. Aman dipakai di server maupun komponen client.
import type { OrderStatus } from "@prisma/client";

// Status yang memberi hak membuat undangan. Pembayaran dikonfirmasi manual oleh admin.
export const ACCESS_STATUSES: OrderStatus[] = ["PAID", "IN_PROGRESS", "COMPLETED"];

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: "Menunggu dihubungi",
  CONTACTED: "Sudah dihubungi",
  WAITING_PAYMENT: "Menunggu pembayaran",
  PAID: "Sudah dibayar",
  IN_PROGRESS: "Sedang dikerjakan",
  COMPLETED: "Selesai",
  CANCELLED: "Dibatalkan",
};

// Pesan untuk pelanggan di dashboard pesanan.
export const CUSTOMER_STATUS_MESSAGE: Record<OrderStatus, string> = {
  PENDING: "Pesananmu sudah dibuat. Silakan hubungi admin kami melalui WhatsApp.",
  CONTACTED: "Admin sudah menghubungimu. Lanjutkan percakapan di WhatsApp.",
  WAITING_PAYMENT: "Silakan selesaikan pembayaran sesuai instruksi dari admin kami.",
  PAID: "Pembayaranmu sudah dikonfirmasi. Sekarang kamu bisa membuat undangan.",
  IN_PROGRESS: "Undanganmu sedang kami siapkan.",
  COMPLETED: "Undanganmu sudah siap.",
  CANCELLED: "Pesanan ini dibatalkan. Hubungi admin jika ada pertanyaan.",
};

export const ORDER_STATUSES = ["PENDING", "CONTACTED", "WAITING_PAYMENT", "PAID", "IN_PROGRESS", "COMPLETED", "CANCELLED"] as const satisfies readonly OrderStatus[];

export function hasAccess(status: OrderStatus): boolean {
  return ACCESS_STATUSES.includes(status);
}

export function rupiah(value: number): string {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
}

export function formatDateTime(value: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(value);
}
