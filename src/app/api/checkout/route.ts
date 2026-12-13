import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createSnapTransaction, isMidtransConfigured } from "@/lib/midtrans";

/** Start a Midtrans payment for a template. Body: { templateSlug }. Price always comes from the database. */
export async function POST(request: NextRequest) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  if (!isMidtransConfigured()) return NextResponse.json({ error: "Pembayaran belum diaktifkan. Hubungi admin." }, { status: 503 });

  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 }); }
  const slug = body && typeof body === "object" && typeof (body as Record<string, unknown>).templateSlug === "string" ? ((body as Record<string, unknown>).templateSlug as string).slice(0, 120) : "";
  const template = await prisma.template.findFirst({ where: { slug, status: "PUBLISHED" }, select: { id: true, name: true, price: true } });
  if (!template) return NextResponse.json({ error: "Template tidak ditemukan." }, { status: 404 });
  if (template.price <= 0) return NextResponse.json({ error: "Harga template tidak valid." }, { status: 400 });

  const existing = await prisma.templatePurchase.findUnique({ where: { userId_templateId: { userId: user.id, templateId: template.id } }, select: { id: true, status: true } });
  if (existing?.status === "PAID") return NextResponse.json({ error: "Kamu sudah memiliki template ini.", owned: true }, { status: 409 });

  const purchase = existing
    ? await prisma.templatePurchase.update({ where: { id: existing.id }, data: { status: "PENDING", amount: template.price }, select: { id: true } })
    : await prisma.templatePurchase.create({ data: { userId: user.id, templateId: template.id, amount: template.price, status: "PENDING" }, select: { id: true } });

  // Every attempt gets a fresh order id; Midtrans rejects reused ids.
  const orderId = `TH-${purchase.id}-${Date.now().toString(36)}`;
  await prisma.payment.upsert({
    where: { purchaseId: purchase.id },
    create: { purchaseId: purchase.id, providerReference: orderId, grossAmount: template.price, status: "PENDING" },
    update: { providerReference: orderId, grossAmount: template.price, status: "PENDING", paymentUrl: null, paidAt: null, rawNotification: undefined },
  });

  try {
    const snap = await createSnapTransaction({
      orderId,
      amount: template.price,
      item: { id: template.id, name: `Template ${template.name}`, price: template.price },
      customer: { name: user.name, email: user.email },
    });
    await prisma.payment.update({ where: { purchaseId: purchase.id }, data: { paymentUrl: snap.redirectUrl } });
    return NextResponse.json({ redirectUrl: snap.redirectUrl, orderId });
  } catch {
    return NextResponse.json({ error: "Gagal membuat pembayaran. Coba lagi beberapa saat." }, { status: 502 });
  }
}
