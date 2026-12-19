import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Check, ShieldCheck } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CheckoutButton } from "./checkout-button";

export const dynamic = "force-dynamic";

const rupiah = (n: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);

export default async function BuyTemplatePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await getSession();
  if (!user) redirect(`/masuk?next=${encodeURIComponent(`/beli/${slug}`)}`);

  const template = await prisma.template.findFirst({ where: { slug, status: "PUBLISHED" } });
  if (!template) notFound();
  const owned = await prisma.templatePurchase.findFirst({
    where: { userId: user.id, templateId: template.id, status: "PAID", invitation: { is: null } },
    select: { id: true },
  });

  return <main className="dashboard-page">
    <header className="dashboard-nav"><Link href="/" className="text-link"><ArrowLeft size={15}/> Kembali ke katalog</Link><span className="brand">temuhari<span className="brand-dot">.</span></span></header>
    <section className="checkout-card">
      <img src={template.previewImage} alt={template.name}/>
      <div>
        <div className="eyebrow">PEMESANAN · {template.category.toUpperCase()}</div>
        <h1>{template.name}</h1>
        <p>{template.description}</p>
        <ul>
          <li><Check size={14}/> Satu pembelian untuk satu undangan</li>
          <li><Check size={14}/> Daftar tamu, tautan pribadi, RSVP, dan ucapan</li>
          <li><Check size={14}/> Editor terbuka setelah pembayaran diverifikasi admin</li>
        </ul>
        <div className="checkout-total"><span>Total</span><strong>{rupiah(template.price)}</strong></div>
        {owned
          ? <><div className="manage-notice">Kamu memiliki pembelian lunas yang belum digunakan.</div><Link className="button button-dark full-button" href="/dashboard/undangan/baru">Buat undangan sekarang</Link></>
          : <CheckoutButton slug={template.slug} pending={false}/>}
        <small className="checkout-secure"><ShieldCheck size={13}/> Pembayaran melalui transfer manual dan verifikasi admin via WhatsApp.</small>
      </div>
    </section>
  </main>;
}
