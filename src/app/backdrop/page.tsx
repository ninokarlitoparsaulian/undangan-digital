import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Instagram, MapPin, MessageCircle } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { readEventData } from "@/lib/invitation";
import { BACKDROP_PARTNER, EVENT_TYPES, partnerWhatsappLink, rupiah } from "@/lib/backdrop";
import { BackdropOrderForm } from "./order-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Backdrop & Dekorasi · TemuHari × Mumtaz Project", description: `Pesan backdrop dan dekorasi acara di ${BACKDROP_PARTNER.area}.` };

export default async function BackdropPage({ searchParams }: { searchParams: Promise<{ paket?: string; undangan?: string }> }) {
  const { paket, undangan } = await searchParams;
  const user = await getSession();
  const packages = await prisma.backdropPackage.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } });

  // Prefill from one of the user's own invitations ("Pesan backdrop" from the invitation manager).
  let prefill: { invitationId: string; date: string; location: string; eventType: string } | null = null;
  if (user && typeof undangan === "string") {
    const inv = await prisma.invitation.findFirst({ where: { id: undangan, ownerId: user.id }, select: { id: true, eventData: true } });
    if (inv) {
      const d = readEventData(inv.eventData);
      prefill = { invitationId: inv.id, date: d.eventDate, location: [d.venue, d.address].filter(Boolean).join(", "), eventType: "Resepsi" };
    }
  }

  return <main className="dashboard-page backdrop-page">
    <header className="dashboard-nav"><Link href="/" className="text-link"><ArrowLeft size={15}/> TemuHari</Link><span className="brand">temuhari<span className="brand-dot">.</span> <small className="partner-x">× {BACKDROP_PARTNER.name}</small></span></header>

    <section className="dashboard-welcome backdrop-hero">
      <div className="eyebrow">BACKDROP & DEKORASI · PARTNER RESMI</div>
      <h1>Lengkapi harimu dengan <em>backdrop impian.</em></h1>
      <p>TemuHari bekerja sama dengan <strong>{BACKDROP_PARTNER.name}</strong> untuk backdrop dan dekorasi wedding, lamaran, ulang tahun, tasyakuran, hingga acara kantor.</p>
      <div className="backdrop-meta">
        <span><MapPin size={14}/> {BACKDROP_PARTNER.area}</span>
        <a href={BACKDROP_PARTNER.instagram} target="_blank" rel="noreferrer"><Instagram size={14}/> @mumtazproject_backdrop</a>
        <a href={partnerWhatsappLink("Halo Mumtaz Project, saya ingin tanya pricelist backdrop (dari TemuHari).")} target="_blank" rel="noreferrer"><MessageCircle size={14}/> Tanya pricelist</a>
      </div>
    </section>

    <section className="dashboard-section">
      <div className="dashboard-section-head"><div><span className="eyebrow">PILIHAN PAKET</span><h2>Portofolio & paket</h2></div></div>
      <div className="backdrop-grid">
        {packages.map(p => <article key={p.id} id={p.slug}>
          {p.instagramPost
            ? <iframe src={`https://www.instagram.com/p/${encodeURIComponent(p.instagramPost)}/embed`} title={`Portofolio ${p.name}`} loading="lazy" allowTransparency scrolling="no"/>
            : p.imageUrl ? <img src={p.imageUrl} alt={p.name}/> : <div className="backdrop-placeholder"><span>{p.category}</span></div>}
          <div>
            <span className="backdrop-cat">{p.category}</span>
            <strong>{p.name}</strong>
            <p>{p.description}</p>
            <span className="backdrop-price">{p.startingPrice ? `Mulai ${rupiah(p.startingPrice)}` : "Harga via konsultasi"}</span>
            <a className="button button-dark" href={`/backdrop?paket=${p.slug}#pesan`}>Pesan paket ini</a>
          </div>
        </article>)}
      </div>
    </section>

    <section className="dashboard-section" id="pesan">
      <div className="dashboard-section-head"><div><span className="eyebrow">BOOKING</span><h2>Pesan backdrop</h2></div></div>
      <BackdropOrderForm
        packages={packages.map(p => ({ slug: p.slug, name: p.name }))}
        eventTypes={[...EVENT_TYPES]}
        initialPackage={typeof paket === "string" && packages.some(p => p.slug === paket) ? paket : ""}
        defaultName={user?.name || ""}
        prefill={prefill}
        loggedIn={Boolean(user)}
      />
    </section>
    <footer className="dashboard-footer">TemuHari × {BACKDROP_PARTNER.name} · Ketersediaan tanggal dan harga dikonfirmasi langsung oleh {BACKDROP_PARTNER.name}.</footer>
  </main>;
}
