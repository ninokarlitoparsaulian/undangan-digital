import { NextRequest, NextResponse } from "next/server";
import { applyTransactionStatus, fetchTransactionStatus, isMidtransConfigured, verifySignature } from "@/lib/midtrans";

/**
 * Midtrans HTTP notification (webhook). Set this URL in the Midtrans dashboard:
 * Settings → Payment → Notification URL → https://<domain>/api/payments/midtrans/notification
 *
 * The signature is checked first, then the status is re-fetched from Midtrans so a
 * forged or replayed body can never mark a purchase as paid.
 */
export async function POST(request: NextRequest) {
  if (!isMidtransConfigured()) return NextResponse.json({ error: "not configured" }, { status: 503 });
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "invalid json" }, { status: 400 }); }
  if (!verifySignature(body)) return NextResponse.json({ error: "invalid signature" }, { status: 403 });

  const status = await fetchTransactionStatus(body.order_id as string);
  if (!status) return NextResponse.json({ error: "status unavailable" }, { status: 502 }); // Midtrans retries non-2xx

  const result = await applyTransactionStatus(status);
  if (!result.ok && result.reason === "unknown_order") return NextResponse.json({ ok: true, ignored: true }); // e.g. Midtrans dashboard test ping
  if (!result.ok) return NextResponse.json({ error: result.reason }, { status: 400 });
  return NextResponse.json({ ok: true });
}
