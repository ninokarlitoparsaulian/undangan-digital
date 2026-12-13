import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";
import type { PaymentStatus, PurchaseStatus } from "@prisma/client";

/**
 * Midtrans Snap integration (server only).
 * Env: MIDTRANS_SERVER_KEY, MIDTRANS_IS_PRODUCTION ("true" for live), AUTH_URL (public site URL).
 */
function config() {
  const serverKey = process.env.MIDTRANS_SERVER_KEY || "";
  if (!serverKey) throw new Error("MIDTRANS_SERVER_KEY belum diatur.");
  const isProduction = process.env.MIDTRANS_IS_PRODUCTION === "true";
  return {
    serverKey,
    isProduction,
    snapUrl: isProduction ? "https://app.midtrans.com/snap/v1/transactions" : "https://app.sandbox.midtrans.com/snap/v1/transactions",
    apiBase: isProduction ? "https://api.midtrans.com" : "https://api.sandbox.midtrans.com",
    auth: `Basic ${Buffer.from(`${serverKey}:`).toString("base64")}`,
  };
}

export function isMidtransConfigured() {
  return Boolean(process.env.MIDTRANS_SERVER_KEY);
}

export function appUrl() {
  return (process.env.AUTH_URL || "http://localhost:3000").replace(/\/$/, "");
}

type SnapRequest = {
  orderId: string;
  amount: number;
  item: { id: string; name: string; price: number };
  customer: { name: string; email: string };
};

export async function createSnapTransaction(input: SnapRequest) {
  const { snapUrl, auth } = config();
  const response = await fetch(snapUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: auth },
    body: JSON.stringify({
      transaction_details: { order_id: input.orderId, gross_amount: input.amount },
      item_details: [{ id: input.item.id, name: input.item.name.slice(0, 50), price: input.item.price, quantity: 1 }],
      customer_details: { first_name: input.customer.name.slice(0, 50), email: input.customer.email },
      callbacks: { finish: `${appUrl()}/pembayaran/selesai` },
      expiry: { unit: "hours", duration: 24 },
    }),
    cache: "no-store",
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || typeof data.token !== "string" || typeof data.redirect_url !== "string") {
    console.error("Midtrans Snap error", response.status, data);
    throw new Error("Gagal membuat transaksi pembayaran.");
  }
  return { token: data.token as string, redirectUrl: data.redirect_url as string };
}

export type MidtransStatus = {
  order_id: string;
  status_code: string;
  gross_amount: string;
  transaction_status: string;
  fraud_status?: string;
  transaction_id?: string;
  signature_key?: string;
  [key: string]: unknown;
};

/** Ask Midtrans directly for the authoritative status of an order. */
export async function fetchTransactionStatus(orderId: string): Promise<MidtransStatus | null> {
  const { apiBase, auth } = config();
  const response = await fetch(`${apiBase}/v2/${encodeURIComponent(orderId)}/status`, {
    headers: { Accept: "application/json", Authorization: auth },
    cache: "no-store",
  });
  const data = await response.json().catch(() => null);
  if (!data || typeof data.transaction_status !== "string" || data.order_id !== orderId) return null;
  return data as MidtransStatus;
}

export function verifySignature(body: { order_id?: unknown; status_code?: unknown; gross_amount?: unknown; signature_key?: unknown }) {
  const { serverKey } = config();
  if (typeof body.order_id !== "string" || typeof body.status_code !== "string" || typeof body.gross_amount !== "string" || typeof body.signature_key !== "string") return false;
  const expected = crypto.createHash("sha512").update(body.order_id + body.status_code + body.gross_amount + serverKey).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(body.signature_key);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function mapStatus(status: MidtransStatus): { payment: PaymentStatus; purchase: PurchaseStatus } {
  const fraudOk = !status.fraud_status || status.fraud_status === "accept";
  switch (status.transaction_status) {
    case "settlement": return { payment: "SETTLEMENT", purchase: "PAID" };
    case "capture": return fraudOk ? { payment: "SETTLEMENT", purchase: "PAID" } : { payment: "PENDING", purchase: "PENDING" };
    case "deny": return { payment: "DENY", purchase: "FAILED" };
    case "cancel": return { payment: "CANCEL", purchase: "FAILED" };
    case "expire": return { payment: "EXPIRE", purchase: "FAILED" };
    case "failure": return { payment: "DENY", purchase: "FAILED" };
    case "refund":
    case "partial_refund": return { payment: "REFUND", purchase: "REFUNDED" };
    default: return { payment: "PENDING", purchase: "PENDING" };
  }
}

/**
 * Apply a Midtrans status (always one fetched from Midtrans' API, never trusted
 * from the browser) to our Payment and TemplatePurchase rows.
 */
export async function applyTransactionStatus(status: MidtransStatus) {
  const select = { id: true, grossAmount: true, purchaseId: true, purchase: { select: { status: true } } } as const;
  let payment = await prisma.payment.findUnique({ where: { providerReference: status.order_id }, select });
  let olderAttempt = false;
  if (!payment) {
    // The buyer may finish paying an older Snap link after starting a new attempt.
    // Order ids embed the purchase id, so a successful older payment still counts.
    const match = /^TH-(.+)-[a-z0-9]+$/.exec(status.order_id);
    if (match) { payment = await prisma.payment.findUnique({ where: { purchaseId: match[1] }, select }); olderAttempt = Boolean(payment); }
  }
  if (!payment) return { ok: false as const, reason: "unknown_order" };

  const paidAmount = Math.round(Number(status.gross_amount));
  if (!Number.isFinite(paidAmount) || paidAmount !== payment.grossAmount) {
    console.error("Midtrans amount mismatch", status.order_id, status.gross_amount, payment.grossAmount);
    return { ok: false as const, reason: "amount_mismatch" };
  }

  const mapped = mapStatus(status);
  // An older attempt only matters if it was actually paid; otherwise keep tracking the current one.
  if (olderAttempt && mapped.purchase !== "PAID") return { ok: true as const, purchaseStatus: payment.purchase.status };
  // Never downgrade a paid purchase because of a late notification for an older attempt.
  const purchaseStatus = payment.purchase.status === "PAID" && mapped.purchase !== "REFUNDED" ? "PAID" : mapped.purchase;

  await prisma.$transaction([
    prisma.payment.update({
      where: { id: payment.id },
      data: { status: mapped.payment, providerReference: status.order_id, rawNotification: status as object, paidAt: mapped.purchase === "PAID" ? new Date() : undefined },
    }),
    prisma.templatePurchase.update({
      where: { id: payment.purchaseId },
      data: { status: purchaseStatus, purchasedAt: purchaseStatus === "PAID" ? new Date() : undefined },
    }),
  ]);
  return { ok: true as const, purchaseStatus };
}
