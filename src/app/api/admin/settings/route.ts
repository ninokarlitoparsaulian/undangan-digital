import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { clean } from "@/lib/invitation";
import { getAdminUser } from "@/lib/admin";
import { SETTINGS_ID, getSiteSettings } from "@/lib/settings";
import { normalizePhone } from "@/lib/whatsapp";

/** Hanya admin. Menyimpan nomor WhatsApp admin, nama usaha, pesan order, dan pesan bantuan. */
export async function PUT(request: NextRequest) {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });

  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 }); }
  const data = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;

  const whatsappNumber = normalizePhone(clean(data.whatsappNumber, 25));
  if (whatsappNumber && !/^62\d{7,13}$/.test(whatsappNumber)) {
    return NextResponse.json({ error: "Nomor WhatsApp tidak valid. Contoh: 081234567890." }, { status: 400 });
  }
  const businessName = clean(data.businessName, 80);
  const defaultWhatsappMessage = clean(data.defaultWhatsappMessage, 1000);
  const supportMessage = clean(data.supportMessage, 1000);
  if (!businessName) return NextResponse.json({ error: "Nama usaha wajib diisi." }, { status: 400 });
  if (!defaultWhatsappMessage) return NextResponse.json({ error: "Pesan order wajib diisi." }, { status: 400 });
  if (!supportMessage) return NextResponse.json({ error: "Pesan bantuan wajib diisi." }, { status: 400 });

  await getSiteSettings();
  await prisma.siteSettings.update({
    where: { id: SETTINGS_ID },
    data: { whatsappNumber, businessName, defaultWhatsappMessage, supportMessage },
  });
  return NextResponse.json({ ok: true });
}
