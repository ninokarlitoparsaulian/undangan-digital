import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ACCESS_STATUSES, CUSTOMER_STATUS_MESSAGE, ORDER_STATUS_LABEL, rupiah } from "@/lib/order-status";
import { formatDateTime } from "@/lib/order-status";
import { getSiteSettings } from "@/lib/settings";
import { resolveWhatsappNumber, whatsappLink } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

// Pelanggan hanya bisa melihat pesanannya sendiri. Catatan internal admin tidak ditampilkan.
export default async function MyOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSession();
  if (!user) redirect(`/masuk?next=${encodeURIComponent(`/dashboard/pesanan/${id}`)}`);

  const [order, settings] = await Promise.all([
    prisma.order.findFirst({
      where: { id, userId: user.id },
      include: { template: { select: { name: true } }, product: { select: { name: true } } },
    }),
    getSiteSettings(),
  ]);
  if (!order) notFound();

  const hasAccess = ACCESS_STATUSES.includes(order.status);
  const number = resolveWhatsappNumber(settings.whatsappNumber);
  const contactUrl = number ? whatsappLink(number, `${settings.supportMessage}\nNomor pesanan: ${order.orderNumber}`) : null;

  return <main className="dashboard-page">
    <header className="dashboard-nav"><Link href="/dashboard/pesanan" className="text-link"><ArrowLeft size={15}/> Pesanan saya</Link><span className="brand">temuhari<span className="brand-dot">.</span></span></header>
    <section className="dashboard-welcome"><div className="eyebrow">{order.orderNumber}</div><h1>{order.template.name}</h1><p>{CUSTOMER_STATUS_MESSAGE[order.status]}</p></section>

    <section className="dashboard-section">
      <div className="dashboard-list">
        <article><div><strong>Status</strong><span>{ORDER_STATUS_LABEL[order.status]}</span></div></article>
        <article><div><strong>Paket</strong><span>{order.product.name}</span></div></article>
        <article><div><strong>Total</strong><span>{rupiah(order.totalAmount)}</span></div></article>
        <article><div><strong>Tanggal pesanan</strong><span>{formatDateTime(order.createdAt)}</span></div></article>
        <article><div><strong>Konfirmasi pembayaran</strong><span>{order.confirmedAt ? `${formatDateTime(order.confirmedAt)}${order.paymentMethod ? ` · ${order.paymentMethod}` : ""}` : "Belum dikonfirmasi"}</span></div></article>
      </div>
    </section>

    <section className="dashboard-section">
      <div className="dashboard-section-head"><div><span className="eyebrow">BANTUAN</span><h2>Hubungi admin</h2></div></div>
      {contactUrl ? (
        <a className="button button-dark" href={contactUrl} target="_blank" rel="noreferrer"><MessageCircle size={15}/> Chat admin via WhatsApp</a>
      ) : (
        <p className="muted">Nomor WhatsApp admin belum diatur.</p>
      )}
      {hasAccess && (
        <div className="dashboard-section">
          <Link className="button button-dark" href="/dashboard/undangan/baru">Buat undangan sekarang</Link>
        </div>
      )}
    </section>
    <footer className="dashboard-footer">© 2026 TemuHari · Dibuat untuk setiap cerita.</footer>
  </main>;
}
