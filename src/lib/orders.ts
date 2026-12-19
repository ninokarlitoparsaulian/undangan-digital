// Pembuatan nomor pesanan (server only).
import { randomBytes } from "node:crypto";

// Contoh: TH-LQ4X2M-A1B2. Unik di database lewat kolom order_number.
export function generateOrderNumber(): string {
  return `TH-${Date.now().toString(36).toUpperCase()}-${randomBytes(2).toString("hex").toUpperCase()}`;
}
