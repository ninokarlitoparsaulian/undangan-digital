import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { clean } from "@/lib/invitation";
import { EVENT_TYPES, orderWhatsappText, partnerWhatsappLink } from "@/lib/backdrop";

/** Public backdrop booking request. Login is optional; logged-in orders show up in the dashboard. */
export async function POST(request: NextRequest) {
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 }); }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
  const data = body as Record<string, unknown>;

  // Honeypot: real users never fill this hidden field.
  if (clean(data.website, 100)) return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });

  const user = await getSession();
  const name = clean(data.name, 80);
  const phone = clean(data.phone, 25).replace(/[^\d+]/g, "");
  const eventType = clean(data.eventType, 60);
  const eventDateRaw = clean(data.eventDate, 20);
  const location = clean(data.location, 300);
  const notes = clean(data.notes, 1500);
  const packageSlug = clean(data.packageSlug, 120);
  const invitationId = clean(data.invitationId, 80);

  if (name.length < 2) return NextResponse.json({ error: "Nama minimal 2 karakter." }, { status: 400 });
  if (phone.replace(/\D/g, "").length < 9) return NextResponse.json({ error: "Nomor WhatsApp tidak valid." }, { status: 400 });
  if (!(EVENT_TYPES as readonly string[]).includes(eventType)) return NextResponse.json({ error: "Pilih jenis acara." }, { status: 400 });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(eventDateRaw)) return NextResponse.json({ error: "Tanggal acara tidak valid." }, { status: 400 });
  const eventDate = new Date(`${eventDateRaw}T00:00:00+07:00`);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  if (Number.isNaN(eventDate.getTime()) || eventDate.getTime() < today.getTime() - 86400000) return NextResponse.json({ error: "Tanggal acara sudah lewat." }, { status: 400 });
  if (location.length < 5) return NextResponse.json({ error: "Isi lokasi acara (alamat atau kota)." }, { status: 400 });

  const pkg = packageSlug ? await prisma.backdropPackage.findFirst({ where: { slug: packageSlug, isActive: true }, select: { id: true, name: true } }) : null;
  // Only link an invitation the signed-in user owns.
  const invitation = user && invitationId ? await prisma.invitation.findFirst({ where: { id: invitationId, ownerId: user.id }, select: { id: true } }) : null;

  // Basic abuse limit: 5 requests per phone number per day.
  const recent = await prisma.backdropOrder.count({ where: { phone, createdAt: { gte: new Date(Date.now() - 86400000) } } });
  if (recent >= 5) return NextResponse.json({ error: "Terlalu banyak pesanan dari nomor ini. Hubungi kami lewat WhatsApp." }, { status: 429 });

  const code = `BD-${Date.now().toString(36).toUpperCase().slice(-5)}${crypto.randomUUID().slice(0, 3).toUpperCase()}`;
  const order = await prisma.backdropOrder.create({
    data: { code, userId: user?.id, packageId: pkg?.id, invitationId: invitation?.id, name, phone, eventType, eventDate, location, notes: notes || null },
    select: { code: true, name: true, eventType: true, eventDate: true, location: true, notes: true },
  });

  return NextResponse.json({
    order: { code: order.code },
    whatsappUrl: partnerWhatsappLink(orderWhatsappText({ ...order, packageName: pkg?.name })),
  }, { status: 201 });
}
