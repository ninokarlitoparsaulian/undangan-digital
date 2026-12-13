import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Check, ShieldCheck } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isMidtransConfigured } from "@/lib/midtrans";
import { CheckoutButton } from "./checkout-button";

export const dynamic = "force-dynamic";

const rupiah = (n: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);

export default async function BuyTemplatePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await getSession();
  if (!user) redirect(`/masuk?next=${encodeURIComponent(`/beli/${slug}`)}`);

  const template = await prisma.template.findFirst({ where: { slug, status: "PUBLISHED" } });
  if (!template) notFound();
  const purchase = await prisma.templatePurchase.findUnique({ where: { userId_templateId: { userId: user.id, templateId: template.id } }, select: { status: true } });
  const owned = purchase?.status === "PAID";

  return <main className="dashboard-page">
    <header className="dashboard-nav"><Link href="/" className="text-link"><ArrowLeft size={15}/> Kembali ke katalog</Link><span className="brand">temuhari<span className="brand-dot">.</span></span></header>
    <section className="checkout-card">
      <img src={template.previewImage} alt={template.name}/>
      <div>
        <div className="eyebrow">CHECKOUT · {template.category.toUpperCase()}</div>
        <h1>{template.name}</h1>
        <p>{template.description}</p>
        <ul>
          <li><Check size={14}/> Bisa dipakai untuk membuat undangan kapan saja</li>
          <li><Check size={14}/> Daftar tamu, tautan pribadi, RSVP, dan ucapan</li>
          <li><Check size={14}/> Pembayaran aman via Midtrans (QRIS, VA bank, e-wallet, kartu)</li>
        </ul>
        <div className="checkout-total"><span>Total</span><strong>{rupiah(template.price)}</strong></div>
        {owned
          ? <><div className="manage-notice">Kamu sudah memiliki template ini.</div><Link className="button button-dark full-button" href="/dashboard/undangan/baru">Buat undangan sekarang</Link></>
          : isMidtransConfigured()
            ? <CheckoutButton slug={template.slug} pending={purchase?.status === "PENDING"}/>
            : <div className="auth-error">Pembayaran belum diaktifkan oleh admin.</div>}
        <small className="checkout-secure"><ShieldCheck size={13}/> Template aktif otomatis setelah pembayaran terverifikasi.</small>
      </div>
    </section>
  </main>;
}
