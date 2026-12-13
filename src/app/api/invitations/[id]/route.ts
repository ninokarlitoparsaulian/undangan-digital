import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { findOwnedInvitation, readEventData, validateEventData } from "@/lib/invitation";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Params) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  const { id } = await params;
  const invitation = await findOwnedInvitation(id, user.id);
  if (!invitation) return NextResponse.json({ error: "Undangan tidak ditemukan." }, { status: 404 });

  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 }); }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
  const data = body as Record<string, unknown>;

  const update: { eventData?: ReturnType<typeof readEventData>; title?: string; isPublished?: boolean } = {};
  if (data.eventData !== undefined) {
    const eventData = readEventData(data.eventData);
    const problem = validateEventData(eventData);
    if (problem) return NextResponse.json({ error: problem }, { status: 400 });
    update.eventData = eventData;
    update.title = `${eventData.partnerOne} & ${eventData.partnerTwo}`;
  }
  if (data.isPublished !== undefined) {
    if (typeof data.isPublished !== "boolean") return NextResponse.json({ error: "Status publikasi tidak valid." }, { status: 400 });
    update.isPublished = data.isPublished;
  }
  if (Object.keys(update).length === 0) return NextResponse.json({ error: "Tidak ada perubahan." }, { status: 400 });

  const saved = await prisma.invitation.update({
    where: { id: invitation.id },
    data: update,
    select: { id: true, slug: true, title: true, isPublished: true, eventData: true, updatedAt: true },
  });
  return NextResponse.json({ invitation: saved });
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  const { id } = await params;
  const invitation = await findOwnedInvitation(id, user.id);
  if (!invitation) return NextResponse.json({ error: "Undangan tidak ditemukan." }, { status: 404 });
  await prisma.$transaction([
    prisma.guestbook.deleteMany({ where: { invitationId: invitation.id } }),
    prisma.invitation.delete({ where: { id: invitation.id } }),
  ]);
  return NextResponse.json({ ok: true });
}
