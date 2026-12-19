import { NextRequest, NextResponse } from "next/server";
import { OrderStatus } from "@prisma/client";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { clean } from "@/lib/invitation";
import { ACCESS_STATUSES } from "@/lib/order-status";
import { generateOrderNumber } from "@/lib/orders";
import { buildOrderMessage, normalizePhone, resolveWhatsappNumber, whatsappLink } from "@/lib/whatsapp";
import { getSiteSettings } from "@/lib/settings";

/**
 * Pelanggan membuat pesanan (status PENDING). Tidak ada cara bagi pelanggan untuk mengubah status.
 * Body: { templateSlug, productId, customerName, customerPhone }. Email diambil dari akun.
 */
export async function POST(request: NextRequest) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });

  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 }); }
  const data = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const templateSlug = clean(data.templateSlug, 120);
  const productId = clean(data.productId, 80);
  const customerName = clean(data.customerName, 80);
  const customerPhone = normalizePhone(clean(data.customerPhone, 25));

  if (!templateSlug) return NextResponse.json({ error: "Template tidak valid." }, { status: 400 });
  if (!productId) return NextResponse.json({ error: "Pilih paket terlebih dahulu." }, { status: 400 });
  if (!customerName) return NextResponse.json({ error: "Nama wajib diisi." }, { status: 400 });
  if (!/^62\d{7,13}$/.test(customerPhone)) {
    return NextResponse.json({ error: "Nomor WhatsApp tidak valid. Contoh: 081234567890." }, { status: 400 });
  }

  const settings = await getSiteSettings();
  const number = resolveWhatsappNumber(settings.whatsappNumber);
  if (!number) return NextResponse.json({ error: "Nomor WhatsApp admin belum diatur. Hubungi admin." }, { status: 503 });

  const [template, product] = await Promise.all([
    prisma.template.findFirst({ where: { slug: templateSlug, status: "PUBLISHED" }, select: { id: true, name: true } }),
    prisma.product.findFirst({ where: { id: productId, active: true }, select: { id: true, name: true, price: true } }),
  ]);
  if (!template) return NextResponse.json({ error: "Template tidak ditemukan." }, { status: 404 });
  if (!product) return NextResponse.json({ error: "Paket tidak tersedia." }, { status: 404 });

  const owned = await prisma.order.findFirst({
    where: { userId: user.id, templateId: template.id, status: { in: ACCESS_STATUSES } },
    select: { id: true },
  });
  if (owned) return NextResponse.json({ error: "Kamu sudah memiliki akses ke template ini.", owned: true }, { status: 409 });

  const order = await prisma.order.create({
    data: {
      userId: user.id,
      templateId: template.id,
      productId: product.id,
      orderNumber: generateOrderNumber(),
      customerName,
      customerPhone,
      customerEmail: user.email,
      totalAmount: product.price,
      status: OrderStatus.PENDING,
      history: {
        create: { oldStatus: null, newStatus: OrderStatus.PENDING, changedById: user.id, notes: "Pesanan dibuat dari website." },
      },
    },
    select: { id: true, orderNumber: true },
  });

  const message = buildOrderMessage({
    intro: settings.defaultWhatsappMessage,
    orderNumber: order.orderNumber,
    templateName: template.name,
    productName: product.name,
    price: product.price,
    customerName,
    customerEmail: user.email,
  });

  return NextResponse.json({
    orderId: order.id,
    orderNumber: order.orderNumber,
    whatsappUrl: whatsappLink(number, message),
  }, { status: 201 });
}
