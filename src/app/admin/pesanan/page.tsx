import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PurchaseOrders } from "./purchase-orders";

export const dynamic = "force-dynamic";

export default async function AdminPurchasesPage() {
  const session = await getSession();
  if (!session) redirect("/masuk?next=/admin/pesanan");
  const admin = await prisma.user.findFirst({
    where: { id: session.id, role: "ADMIN" },
    select: { id: true },
  });
  if (!admin) redirect("/dashboard");

  const orders = await prisma.templatePurchase.findMany({
    orderBy: { createdAt: "desc" },
    take: 300,
    include: {
      user: { select: { name: true, email: true } },
      template: { select: { name: true, slug: true } },
      invitation: { select: { id: true, slug: true } },
    },
  });

  const serializable = orders.map((order) => ({
    ...order,
    createdAt: order.createdAt.toISOString(),
    purchasedAt: order.purchasedAt?.toISOString() ?? null,
  }));

  return <main className="dashboard-page">
    <header className="dashboard-nav">
      <Link href="/dashboard" className="text-link">← Dashboard</Link>
      <span className="brand">temuhari<span className="brand-dot">.</span></span>
    </header>
    <section className="dashboard-welcome">
      <div className="eyebrow">ADMIN · PEMBAYARAN MANUAL</div>
      <h1>Pesanan <em>template.</em></h1>
      <p>Periksa bukti transfer melalui WhatsApp sebelum menandai pesanan sebagai lunas.</p>
    </section>
    <PurchaseOrders initialOrders={serializable} />
  </main>;
}
