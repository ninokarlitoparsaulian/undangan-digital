import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getAdminUser } from "@/lib/admin";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ACCESS_STATUSES, ORDER_STATUS_LABEL, ORDER_STATUSES, rupiah } from "@/lib/order-status";
import { formatDateTime } from "@/lib/order-status";
import type { OrderStatus, Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

type SearchParams = { q?: string | string[]; status?: string | string[] };

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const session = await getSession();
  if (!session) redirect("/masuk?next=/admin/orders");
  const admin = await getAdminUser();
  if (!admin) notFound();

  const sp = await searchParams;
  const q = (Array.isArray(sp.q) ? sp.q[0] : sp.q ?? "").trim().slice(0, 80);
  const statusParam = Array.isArray(sp.status) ? sp.status[0] : sp.status ?? "";
  const status = (ORDER_STATUSES as readonly string[]).includes(statusParam) ? (statusParam as OrderStatus) : undefined;

  const where: Prisma.OrderWhereInput = {
    ...(status ? { status } : {}),
    ...(q ? {
      OR: [
        { orderNumber: { contains: q, mode: "insensitive" } },
        { customerName: { contains: q, mode: "insensitive" } },
        { customerEmail: { contains: q, mode: "insensitive" } },
        { customerPhone: { contains: q.replace(/\D/g, "") || q } },
        { template: { name: { contains: q, mode: "insensitive" } } },
      ],
    } : {}),
  };

  const [orders, groups, revenue] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 300,
      include: { template: { select: { name: true } }, product: { select: { name: true } } },
    }),
    prisma.order.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.order.aggregate({
      where: { status: { in: ACCESS_STATUSES }, confirmedAt: { not: null } },
      _sum: { totalAmount: true },
    }),
  ]);

  const countOf = (s: OrderStatus) => groups.find(g => g.status === s)?._count._all ?? 0;
  const total = groups.reduce((sum, g) => sum + g._count._all, 0);
  const stats: [string, number | string][] = [
    ["Total pesanan", total],
    ["Pending", countOf("PENDING")],
    ["Menunggu pembayaran", countOf("WAITING_PAYMENT")],
    ["Sudah dibayar", countOf("PAID")],
    ["Sedang dikerjakan", countOf("IN_PROGRESS")],
    ["Selesai", countOf("COMPLETED")],
    ["Pendapatan terkonfirmasi", rupiah(revenue._sum.totalAmount ?? 0)],
  ];

  return <main className="dashboard-page">
    <header className="dashboard-nav"><Link href="/dashboard" className="text-link"><ArrowLeft size={15}/> Dashboard</Link><span className="brand">admin<span className="brand-dot">.</span></span></header>
    <section className="dashboard-welcome"><div className="eyebrow">ADMIN · PESANAN</div><h1>Pesanan <em>undangan.</em></h1></section>

    <section className="dashboard-stats">
      {stats.map(([label, value]) => <article key={label}><span>{label}</span><strong>{value}</strong></article>)}
    </section>

    <section className="dashboard-section">
      <form method="get" className="order-filter">
        <input name="q" defaultValue={q} placeholder="Cari nomor order, nama, email, WhatsApp, atau template" />
        <select name="status" defaultValue={status ?? ""}>
          <option value="">Semua status</option>
          {ORDER_STATUSES.map(s => <option key={s} value={s}>{ORDER_STATUS_LABEL[s]}</option>)}
        </select>
        <button className="button button-dark" type="submit">Terapkan</button>
      </form>

      {orders.length === 0 ? (
        <div className="dashboard-empty"><h3>Tidak ada pesanan</h3><p>Coba ubah pencarian atau filter status.</p></div>
      ) : (
        <div className="dashboard-list">
          {orders.map(o => (
            <article key={o.id}>
              <div>
                <strong>{o.orderNumber} · {o.customerName}</strong>
                <span>{o.template.name} · {o.product.name} · {rupiah(o.totalAmount)} · {formatDateTime(o.createdAt)}</span>
                <span>{ORDER_STATUS_LABEL[o.status]}{o.confirmedAt ? ` · dikonfirmasi ${formatDateTime(o.confirmedAt)}` : ""}</span>
              </div>
              <Link href={`/admin/orders/${o.id}`}>Detail <ArrowUpRight size={14}/></Link>
            </article>
          ))}
        </div>
      )}
    </section>
    <footer className="dashboard-footer">Menampilkan maksimal 300 pesanan terbaru. Pendapatan hanya menghitung pesanan yang sudah dikonfirmasi pembayarannya.</footer>
  </main>;
}
