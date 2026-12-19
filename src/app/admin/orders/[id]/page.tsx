import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { getAdminUser } from "@/lib/admin";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ORDER_STATUS_LABEL, rupiah } from "@/lib/order-status";
import { formatDateTime } from "@/lib/order-status";
import { adminChatMessage, whatsappLink, normalizePhone } from "@/lib/whatsapp";
import { OrderAdminForm } from "./order-admin-form";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session) redirect(`/masuk?next=${encodeURIComponent(`/admin/orders/${id}`)}`);
  const admin = await getAdminUser();
  if (!admin) notFound();

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      template: { select: { name: true } },
      product: { select: { name: true } },
      confirmedBy: { select: { name: true } },
      history: { orderBy: { createdAt: "desc" }, include: { changedBy: { select: { name: true } } } },
    },
  });
  if (!order) notFound();

  const chatUrl = whatsappLink(normalizePhone(order.customerPhone), adminChatMessage({ customerName: order.customerName, orderNumber: order.orderNumber }));

  return <main className="dashboard-page">
    <header className="dashboard-nav"><Link href="/admin/orders" className="text-link"><ArrowLeft size={15}/> Semua pesanan</Link><span className="brand">admin<span className="brand-dot">.</span></span></header>
    <section className="dashboard-welcome"><div className="eyebrow">{order.orderNumber}</div><h1>{order.customerName}</h1><p>{ORDER_STATUS_LABEL[order.status]} · {rupiah(order.totalAmount)}</p></section>

    <section className="dashboard-section">
      <div className="dashboard-list">
        <article><div><strong>Template</strong><span>{order.template.name}</span></div></article>
        <article><div><strong>Paket</strong><span>{order.product.name}</span></div></article>
        <article><div><strong>Pelanggan</strong><span>{order.customerName} · {order.customerPhone} · {order.customerEmail}</span></div></article>
        <article><div><strong>Tanggal pesanan</strong><span>{formatDateTime(order.createdAt)}</span></div></article>
        <article><div><strong>Konfirmasi pembayaran</strong><span>{order.confirmedAt ? `${formatDateTime(order.confirmedAt)} oleh ${order.confirmedBy?.name ?? "admin"}` : "Belum dikonfirmasi"}</span></div></article>
      </div>
      <div className="dashboard-section">
        <a className="button button-dark" href={chatUrl} target="_blank" rel="noreferrer"><MessageCircle size={15}/> Chat pelanggan via WhatsApp</a>
      </div>
    </section>

    <section className="dashboard-section">
      <div className="dashboard-section-head"><div><span className="eyebrow">UBAH STATUS</span><h2>Pembayaran dan catatan</h2></div></div>
      <OrderAdminForm
        orderId={order.id}
        status={order.status}
        paymentMethod={order.paymentMethod ?? ""}
        paymentReference={order.paymentReference ?? ""}
        paymentNotes={order.paymentNotes ?? ""}
        adminNotes={order.adminNotes ?? ""}
      />
    </section>

    <section className="dashboard-section">
      <div className="dashboard-section-head"><div><span className="eyebrow">RIWAYAT</span><h2>Riwayat status</h2></div></div>
      {order.history.length === 0 ? <p className="muted">Belum ada riwayat.</p> : (
        <div className="dashboard-list">
          {order.history.map(h => (
            <article key={h.id}>
              <div>
                <strong>{h.oldStatus ? ORDER_STATUS_LABEL[h.oldStatus] : "Dibuat"} → {ORDER_STATUS_LABEL[h.newStatus]}</strong>
                <span>{formatDateTime(h.createdAt)} · {h.changedBy?.name ?? "Pelanggan"}{h.notes ? ` · ${h.notes}` : ""}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
    <footer className="dashboard-footer">Catatan internal dan data pembayaran hanya terlihat oleh admin.</footer>
  </main>;
}
