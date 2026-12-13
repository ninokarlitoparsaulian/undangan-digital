import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ORDER_STATUS_LABEL } from "@/lib/backdrop";
import { AdminOrderRow } from "./order-row";

export const dynamic = "force-dynamic";

export default async function AdminBackdropPage() {
  const session = await getSession();
  if (!session) redirect("/masuk?next=/admin/backdrop");
  const admin = await prisma.user.findFirst({ where: { id: session.id, role: "ADMIN" }, select: { id: true } });
  if (!admin) notFound();

  const orders = await prisma.backdropOrder.findMany({ orderBy: [{ status: "asc" }, { eventDate: "asc" }], take: 500, include: { package: { select: { name: true } } } });
  const counts = Object.fromEntries(Object.keys(ORDER_STATUS_LABEL).map(s => [s, orders.filter(o => o.status === s).length]));

  return <main className="dashboard-page">
    <header className="dashboard-nav"><Link href="/dashboard" className="text-link"><ArrowLeft size={15}/> Dashboard</Link><span className="brand">admin<span className="brand-dot">.</span></span></header>
    <section className="dashboard-welcome"><div className="eyebrow">ADMIN · BACKDROP</div><h1>Pesanan <em>backdrop.</em></h1><p>{Object.entries(ORDER_STATUS_LABEL).map(([k, v]) => `${v}: ${counts[k]}`).join(" · ")}</p></section>
    {orders.length === 0 ? <div className="dashboard-empty"><h3>Belum ada pesanan</h3></div> :
      <div className="dashboard-list admin-orders">{orders.map(o => <AdminOrderRow key={o.id} order={{
        id: o.id, code: o.code, name: o.name, phone: o.phone, eventType: o.eventType, eventDate: o.eventDate.toISOString(), location: o.location,
        notes: o.notes, status: o.status, adminNote: o.adminNote, packageName: o.package?.name || null,
      }}/>)}</div>}
    <footer className="dashboard-footer">Kelola paket backdrop lewat tabel BackdropPackage (Prisma Studio: npm run db:studio).</footer>
  </main>;
}
