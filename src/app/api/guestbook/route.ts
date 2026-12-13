import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { clean } from "@/lib/invitation";

/**
 * Public guestbook ("ucapan & doa"). Body: { slug, guestName, message, token? }.
 * Messages start unapproved; the owner approves them from the dashboard.
 * A valid guest token marks the message as coming from an invited guest and
 * uses the guest's stored name.
 */
export async function POST(request: NextRequest) {
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 }); }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
  const data = body as Record<string, unknown>;
  const slug = clean(data.slug, 120);
  let guestName = clean(data.guestName, 80);
  const message = clean(data.message, 500);
  const token = clean(data.token, 100);

  if (!slug) return NextResponse.json({ error: "Undangan tidak ditemukan." }, { status: 404 });
  if (message.length < 2) return NextResponse.json({ error: "Ucapan minimal 2 karakter." }, { status: 400 });

  const invitation = await prisma.invitation.findFirst({ where: { slug, isPublished: true }, select: { id: true } });
  if (!invitation) return NextResponse.json({ error: "Undangan tidak ditemukan." }, { status: 404 });

  if (token) {
    const guest = await prisma.guest.findFirst({ where: { token, invitationId: invitation.id }, select: { name: true } });
    if (guest) guestName = guest.name;
  }
  if (guestName.length < 2) return NextResponse.json({ error: "Nama minimal 2 karakter." }, { status: 400 });

  // Basic flood protection: cap pending messages per invitation.
  const pending = await prisma.guestbook.count({ where: { invitationId: invitation.id, isApproved: false } });
  if (pending >= 500) return NextResponse.json({ error: "Ucapan sedang tidak dapat diterima. Coba lagi nanti." }, { status: 429 });

  await prisma.guestbook.create({ data: { invitationId: invitation.id, guestName, message } });
  return NextResponse.json({ message: "Terima kasih! Ucapanmu akan tampil setelah disetujui mempelai." }, { status: 201 });
}
