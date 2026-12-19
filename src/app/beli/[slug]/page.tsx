import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Check, ShieldCheck } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ACCESS_STATUSES, ORDER_STATUS_LABEL, rupiah } from "@/lib/order-status";
import { getSiteSettings } from "@/lib/settings";
import { resolveWhatsappNumber } from "@/lib/whatsapp";
import { OrderForm } from "./order-form";

export const dynamic = "force-dynamic";

export default async function OrderTemplatePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await getSession();
  if (!user) redirect(`/masuk?next=${encodeURIComponent(`/beli/${slug}`)}`);

  const template = await prisma.template.findFirst({ where: { slug, status: "PUBLISHED" }, select: { id: true, name: true, slug: true, category: true, description: true, previewImage: true, demoUrl: true } });
  if (!template) notFound();

  const [products, orders, settings] = await Promise.all([
    prisma.product.findMany({ where: { active: true }, orderBy: [{ sortOrder: "asc" }, { price: "asc" }], select: { id: true, name: true, description: true, price: true } }),
    prisma.order.findMany({ where: { userId: user.id, templateId: template.id }, orderBy: { createdAt: "desc" }, select: { id: true, orderNumber: true, status: true } }),
    getSiteSettings(),
  ]);
  const owned = orders.some(o => ACCESS_STATUSES.includes(o.status));
  const openOrder = orders.find(o => !ACCESS_STATUSES.includes(o.status) && o.status !== "CANCELLED");
  const whatsappReady = Boolean(resolveWhatsappNumber(settings.whatsappNumber));

  return <main className="dashboard-page">
    <header className="dashboard-nav"><Link href="/" className="text-link"><ArrowLeft size={15}/> Kembali ke katalog</Link><span className="brand">temuhari<span className="brand-dot">.</span></span></header>
    <section className="checkout-card">
      <img src={template.previewImage} alt={template.name}/>
      <div>
        <div className="eyebrow">PESAN · {template.category.toUpperCase()}</div>
        <h1>{template.name}</h1>
        <p>{template.description}</p>
        {template.demoUrl && <p><a className="text-link" href={template.demoUrl} target="_blank" rel="noreferrer">Lihat demo template</a></p>}
        <ul>
          <li><Check size={14}/> Bisa dipakai untuk membuat undangan kapan saja</li>
          <li><Check size={14}/> Daftar tamu, tautan pribadi, RSVP, dan ucapan</li>
          <li><Check size={14}/> Pembayaran dikonfirmasi langsung oleh admin lewat WhatsApp</li>
        </ul>

        {owned ? (
          <>
            <div className="manage-notice">Kamu sudah memiliki akses ke template ini.</div>
            <Link className="button button-dark full-button" href="/dashboard/undangan/baru">Buat undangan sekarang</Link>
          </>
        ) : openOrder ? (
          <>
            <div className="manage-notice">Kamu sudah punya pesanan {openOrder.orderNumber} ({ORDER_STATUS_LABEL[openOrder.status]}).</div>
            <Link className="button button-dark full-button" href={`/dashboard/pesanan/${openOrder.id}`}>Lihat pesanan</Link>
          </>
        ) : !whatsappReady ? (
          <div className="auth-error">Nomor WhatsApp admin belum diatur. Silakan coba lagi nanti.</div>
        ) : products.length === 0 ? (
          <div className="auth-error">Paket belum tersedia.</div>
        ) : (
          <OrderForm
            templateSlug={template.slug}
            products={products.map(p => ({ id: p.id, name: p.name, description: p.description, price: p.price, label: rupiah(p.price) }))}
            defaultName={user.name}
            email={user.email}
          />
        )}
        <small className="checkout-secure"><ShieldCheck size={13}/> Setelah pesan, kamu diarahkan ke WhatsApp admin untuk instruksi pembayaran.</small>
      </div>
    </section>
  </main>;
}
