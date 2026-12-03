import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function clean(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request: NextRequest) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });

  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 }); }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Data undangan tidak valid." }, { status: 400 });
  const data = body as Record<string, unknown>;
  const templateId = clean(data.templateId, 80);
  const partnerOne = clean(data.partnerOne, 80);
  const partnerTwo = clean(data.partnerTwo, 80);
  const eventDate = clean(data.eventDate, 30);
  const venue = clean(data.venue, 160);

  if (!templateId || partnerOne.length < 2 || partnerTwo.length < 2) return NextResponse.json({ error: "Pilih template dan isi nama kedua mempelai." }, { status: 400 });
  if (!eventDate || Number.isNaN(Date.parse(eventDate))) return NextResponse.json({ error: "Tanggal acara tidak valid." }, { status: 400 });
  if (!venue) return NextResponse.json({ error: "Lokasi acara wajib diisi." }, { status: 400 });

  const entitlement = await prisma.templatePurchase.findFirst({
    where: { userId: user.id, templateId, status: "PAID" },
    select: { templateId: true },
  });
  if (!entitlement) return NextResponse.json({ error: "Kamu belum memiliki hak akses ke template ini." }, { status: 403 });

  const slugBase = `${partnerOne}-dan-${partnerTwo}`.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,60);
  const slug = `${slugBase}-${crypto.randomUUID().slice(0,8)}`;
  const title = `${partnerOne} & ${partnerTwo}`;
  const eventData = {
    partnerOne, partnerTwo, eventDate, venue,
    eventTime: clean(data.eventTime, 40),
    address: clean(data.address, 250),
    story: clean(data.story, 1500),
    greeting: clean(data.greeting, 1000),
  };

  const invitation = await prisma.invitation.create({
    data: { ownerId: user.id, templateId, slug, title, eventData },
    select: { id: true, slug: true, title: true },
  });
  return NextResponse.json({ invitation }, { status: 201 });
}
