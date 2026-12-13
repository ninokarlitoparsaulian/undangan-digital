import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Clock3, Heart, MapPin, Music2 } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatEventDate, readEventData, safeHttpUrl } from "@/lib/invitation";
import { GuestbookSection, RsvpForm } from "./interactive";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }>; searchParams: Promise<{ to?: string | string[] }> };

async function loadInvitation(slug: string) {
  const invitation = await prisma.invitation.findUnique({
    where: { slug },
    select: { id: true, slug: true, title: true, isPublished: true, ownerId: true, eventData: true, template: { select: { previewImage: true } } },
  });
  if (!invitation) return null;
  if (!invitation.isPublished) {
    // Drafts are only visible to their owner as a preview.
    const user = await getSession();
    if (!user || user.id !== invitation.ownerId) return null;
  }
  return invitation;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const invitation = await prisma.invitation.findFirst({ where: { slug, isPublished: true }, select: { title: true, eventData: true } });
  if (!invitation) return { title: "Undangan · TemuHari", robots: { index: false } };
  const data = readEventData(invitation.eventData);
  return {
    title: `The Wedding of ${invitation.title}`,
    description: `${formatEventDate(data.eventDate)} · ${data.venue}`,
    robots: { index: false }, // personal invitations should not be indexed
  };
}

export default async function InvitationPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { to } = await searchParams;
  const invitation = await loadInvitation(slug);
  if (!invitation) notFound();

  const data = readEventData(invitation.eventData);
  const token = typeof to === "string" ? to.slice(0, 100) : "";
  const [guest, wishes] = await Promise.all([
    token ? prisma.guest.findFirst({ where: { token, invitationId: invitation.id }, select: { name: true, token: true, rsvp: { select: { status: true, partySize: true, message: true } } } }) : null,
    prisma.guestbook.findMany({ where: { invitationId: invitation.id, isApproved: true }, orderBy: { createdAt: "desc" }, take: 100, select: { id: true, guestName: true, message: true, createdAt: true } }),
  ]);

  const cover = safeHttpUrl(data.coverImage) || safeHttpUrl(invitation.template.previewImage);
  const mapsUrl = safeHttpUrl(data.mapsUrl) || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([data.venue, data.address].filter(Boolean).join(", "))}`;
  const longDate = formatEventDate(data.eventDate);

  return <main className="public-invitation">
    {!invitation.isPublished && <div className="preview-banner">Pratinjau draft · Undangan ini belum dipublikasikan. <Link href="/dashboard">Kembali ke dashboard</Link></div>}
    <div className="invite-cover" style={cover ? { backgroundImage: `linear-gradient(0deg,rgba(30,32,25,.56),rgba(30,32,25,.15)),url(${JSON.stringify(cover)})` } : undefined}>
      <span className="invite-kicker">THE WEDDING CELEBRATION OF</span>
      <h1>{data.partnerOne} <i>&</i> {data.partnerTwo}</h1>
      <span className="invite-date">{formatEventDate(data.eventDate, "dots")}</span>
      <p>Kepada Yth. Bapak/Ibu/Saudara/i</p>
      <span className="guest-placeholder">{guest?.name || "Tamu Undangan"}</span>
      <a href="#pembuka" className="button button-light">Buka undangan <Heart size={15}/></a>
    </div>

    <section className="invite-intro" id="pembuka">
      <span className="eyebrow">A NEW CHAPTER BEGINS</span>
      <h2>Dengan penuh rasa syukur,<br/>kami mengundang Anda.</h2>
      <p>{data.greeting || "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu pada hari istimewa kami."}</p>
      <div className="invite-couple">
        <div><strong>{data.partnerOne}</strong>{data.partnerOneParents && <small>{data.partnerOneParents}</small>}</div>
        <span>&</span>
        <div><strong>{data.partnerTwo}</strong>{data.partnerTwoParents && <small>{data.partnerTwoParents}</small>}</div>
      </div>
    </section>

    {data.story && <section className="invite-intro invite-story"><span className="eyebrow">OUR STORY</span><h2>Cerita kami</h2><p>{data.story}</p></section>}

    <section className="invite-event" id="detail-acara">
      <span className="eyebrow">SAVE THE DATE</span>
      <h2>Hari bahagia kami</h2>
      <div className="event-grid">
        {data.ceremonyTime && <article><CalendarDays/><span>AKAD / PEMBERKATAN</span><strong>{longDate}</strong><small>{data.ceremonyTime}</small></article>}
        <article><Clock3/><span>RESEPSI</span><strong>{longDate}</strong><small>{data.eventTime || "Waktu menyusul"}</small></article>
        <article><MapPin/><span>LOKASI</span><strong>{data.venue}</strong><small>{data.address}</small></article>
      </div>
      <a className="button button-dark" href={mapsUrl} target="_blank" rel="noreferrer">Lihat lokasi <MapPin size={15}/></a>
    </section>

    <section className="invite-rsvp" id="rsvp">
      <Heart/>
      <h2>Merupakan kebahagiaan<br/>bagi kami atas kehadiran Anda.</h2>
      {guest
        ? <RsvpForm token={guest.token} guestName={guest.name} initial={guest.rsvp} disabled={!invitation.isPublished}/>
        : <p>Konfirmasi kehadiran tersedia melalui tautan pribadi yang dikirim oleh mempelai.</p>}
    </section>

    <GuestbookSection slug={invitation.slug} token={guest?.token || ""} defaultName={guest?.name || ""} disabled={!invitation.isPublished}
      wishes={wishes.map(w => ({ id: w.id, guestName: w.guestName, message: w.message, createdAt: w.createdAt.toISOString() }))}/>

    <footer className="invite-footer"><Music2 size={16}/><span>Made with love · TemuHari</span><Link href="/">Buat undanganmu</Link></footer>
  </main>;
}
