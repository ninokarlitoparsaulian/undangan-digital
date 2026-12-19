import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 });
  }

  const slug =
    body && typeof body === "object" && typeof (body as Record<string, unknown>).templateSlug === "string"
      ? ((body as Record<string, unknown>).templateSlug as string).slice(0, 120).trim()
      : "";
  if (!slug) return NextResponse.json({ error: "Template tidak valid." }, { status: 400 });

  const adminPhone = (process.env.NEXT_PUBLIC_WHATSAPP_ADMIN || "").replace(/\\D/g, "");
  if (!adminPhone) {
    return NextResponse.json({ error: "Nomor WhatsApp admin belum dikonfigurasi." }, { status: 503 });
  }

  const template = await prisma.template.findFirst({
    where: { slug, status: "PUBLISHED" },
    select: { id: true, name: true, price: true },
  });
  if (!template) return NextResponse.json({ error: "Template tidak ditemukan." }, { status: 404 });
  if (template.price <= 0) return NextResponse.json({ error: "Harga template tidak valid." }, { status: 400 });

  // Each checkout creates a separate order. Payment is confirmed manually by an admin.
  const purchase = await prisma.templatePurchase.create({
    data: {
      userId: user.id,
      templateId: template.id,
      amount: template.price,
      status: "WAITING_PAYMENT",
    },
    select: { id: true, amount: true, createdAt: true },
  });

  await prisma.payment.create({
    data: {
      purchaseId: purchase.id,
      provider: "MANUAL_TRANSFER",
      grossAmount: purchase.amount,
      status: "PENDING",
    },
  });

  const message = [
    "Halo Admin TemuHari 👋",
    "",
    "Saya ingin memesan undangan digital.",
    "",
    `ID Pesanan: ${purchase.id}`,
    `Nama: ${user.name}`,
    `Email: ${user.email}`,
    `Template: ${template.name}`,
    `Harga: Rp${purchase.amount.toLocaleString("id-ID")}`,
    "",
    "Mohon informasi rekening dan instruksi pembayaran.",
    "",
    "Terima kasih.",
  ].join("\\n");

  const whatsappUrl = `https://wa.me/${adminPhone}?text=${encodeURIComponent(message)}`;
  return NextResponse.json({ orderId: purchase.id, whatsappUrl }, { status: 201 });
}
