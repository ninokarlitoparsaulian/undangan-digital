import Link from "next/link";
import { currentUser } from "@/lib/wedding/guard";
import { ordersForCustomer } from "@/lib/wedding/orders";
import { prisma } from "@/lib/prisma";
import { logoutAction } from "../actions";

export const dynamic = "force-dynamic";

const statusLabel: Record<string, string> = { ASSIGNED: "Draf", LIVE: "Live", EXPIRED: "Kedaluwarsa" };

export default async function CustomerDashboard() {
  const user = await currentUser("CUSTOMER");
  const orders = await ordersForCustomer(user.id);
  const invitations = await prisma.wedInvitation.findMany({
    where: { orderId: { in: orders.map((o) => o.id) } },
    select: { orderId: true, slug: true, status: true },
  });
  const byOrder = new Map(invitations.map((i) => [i.orderId, i]));
  return (
    <>
      <h1>Pesanan saya</h1>
      <div className="wed-card">
        {orders.length === 0 ? <p>Belum ada pesanan. Hubungi admin untuk mengaktifkan tema.</p> : (
          <table className="wed-table">
            <thead><tr><th>Tema</th><th>Status</th><th>Alamat</th><th /></tr></thead>
            <tbody>
              {orders.map((order) => {
                const inv = byOrder.get(order.id);
                const status = inv && inv.status !== "ASSIGNED" ? inv.status : order.status;
                return (
                  <tr key={order.id}>
                    <td>{order.themeId}</td>
                    <td><span className="wed-badge">{statusLabel[status] ?? status}</span></td>
                    <td>{inv?.slug ?? "-"}</td>
                    <td><Link href={`/wedding/dashboard/${order.id}`}>Buka</Link></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
      <form action={logoutAction}><button type="submit" className="wed-button">Keluar</button></form>
    </>
  );
}
