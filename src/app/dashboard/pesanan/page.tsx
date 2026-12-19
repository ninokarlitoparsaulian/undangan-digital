import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CUSTOMER_STATUS_MESSAGE, ORDER_STATUS_LABEL, rupiah } from "@/lib/order-status";
import { formatDateTime } from "@/lib/order-status";

export const dynamic = "force-dynamic";

export default async function MyOrdersPage() {
  const user = await getSession();
  if (!user) redirect("/masuk?next=/dashboard/pesanan");

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { template: { select: { name: true } }, product: { select: { name: true } } },
  });

  return <main className="dashboard-page">
    <header className="dashboard-nav"><Link href="/dashboard" className="text-link"><ArrowLeft size={15}/> Dashboard</Link><span className="brand">temuhari<span className="brand-dot">.</span></span></header>
    <section className="dashboard-welcome"><div className="eyebrow">PESANAN SAYA</div><h1>Pesanan <em>kamu.</em></h1><p>Pantau status pesananmu di sini.</p></section>
    {orders.length === 0 ? (
      <div className="dashboard-empty"><h3>Belum ada pesanan</h3><p>Pilih template di katalog untuk memesan undangan.</p><Link href="/#koleksi" className="button button-dark">Lihat koleksi</Link></div>
    ) : (
      <div className="dashboard-list">
        {orders.map(o => (
          <article key={o.id}>
            <div>
              <strong>{o.orderNumber} · {o.template.name}</strong>
              <span>{o.product.name} · {rupiah(o.totalAmount)} · {formatDateTime(o.createdAt)}</span>
              <span>{ORDER_STATUS_LABEL[o.status]}: {CUSTOMER_STATUS_MESSAGE[o.status]}</span>
            </div>
            <Link href={`/dashboard/pesanan/${o.id}`}>Detail <ArrowUpRight size={14}/></Link>
          </article>
        ))}
      </div>
    )}
    <footer className="dashboard-footer">© 2026 TemuHari · Dibuat untuk setiap cerita.</footer>
  </main>;
}
