// Pesan dan tautan WhatsApp (click-to-chat). Nomor dibaca dari pengaturan toko atau env, tidak di-hardcode.
import { rupiah } from "./order-status";

// Mengubah nomor menjadi format internasional tanpa simbol: 0812... menjadi 62812...
export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  return digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
}

export function resolveWhatsappNumber(settingsNumber?: string | null): string {
  return normalizePhone(settingsNumber || process.env.WHATSAPP_NUMBER || "");
}

// Format resmi: https://wa.me/NOMOR?text=PESAN_TERENKODE
export function whatsappLink(number: string, text: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

export function buildOrderMessage(input: {
  intro: string;
  orderNumber: string;
  templateName: string;
  productName: string;
  price: number;
  customerName: string;
  customerEmail: string;
}): string {
  return [
    input.intro.trim(),
    "",
    "Order Details:",
    `- Order ID: ${input.orderNumber}`,
    `- Template: ${input.templateName}`,
    `- Package: ${input.productName}`,
    `- Price: ${rupiah(input.price)}`,
    `- Customer Name: ${input.customerName}`,
    `- Email: ${input.customerEmail}`,
    "",
    "Please provide payment instructions.",
    "Thank you.",
  ].join("\n");
}

// Pesan dari admin ke pelanggan: dibuka dari halaman admin.
export function adminChatMessage(input: { customerName: string; orderNumber: string }): string {
  return `Halo ${input.customerName}, ini admin terkait pesanan ${input.orderNumber}. Ada yang bisa kami bantu?`;
}
