import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { clean, findOwnedInvitation } from "@/lib/invitation";

type Params = { params: Promise<{ id: string }> };
const MAX_GUESTS_PER_INVITATION = 2000;
const MAX_GUESTS_PER_REQUEST = 200;

/**
 * Add guests. Body: { guests: [{ name, phone? }] } or { name, phone? }.
 * Bulk input lets the dashboard paste one name per line.
 */
export async function POST(request: NextRequest, { params }: Params) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  const { id } = await params;
  const invitation = await findOwnedInvitation(id, user.id);
  if (!invitation) return NextResponse.json({ error: "Undangan tidak ditemukan." }, { status: 404 });

  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 }); }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
  const data = body as Record<string, unknown>;
  const rawList = Array.isArray(data.guests) ? data.guests : [data];

  const guests = rawList
    .map(item => (item && typeof item === "object" ? (item as Record<string, unknown>) : {}))
    .map(item => ({ name: clean(item.name, 100), phone: clean(item.phone, 25).replace(/[^\d+]/g, "") || null }))
    .filter(g => g.name.length >= 1);

  if (guests.length === 0) return NextResponse.json({ error: "Isi minimal satu nama tamu." }, { status: 400 });
  if (guests.length > MAX_GUESTS_PER_REQUEST) return NextResponse.json({ error: `Maksimal ${MAX_GUESTS_PER_REQUEST} tamu sekali tambah.` }, { status: 400 });

  const existing = await prisma.guest.count({ where: { invitationId: invitation.id } });
  if (existing + guests.length > MAX_GUESTS_PER_INVITATION) return NextResponse.json({ error: `Batas ${MAX_GUESTS_PER_INVITATION} tamu per undangan.` }, { status: 400 });

  const created = await prisma.$transaction(
    guests.map(g => prisma.guest.create({
      data: { invitationId: invitation.id, name: g.name, phone: g.phone },
      select: { id: true, name: true, phone: true, token: true, createdAt: true, rsvp: { select: { status: true, partySize: true, message: true } } },
    })),
  );
  return NextResponse.json({ guests: created }, { status: 201 });
}
