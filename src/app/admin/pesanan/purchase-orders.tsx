"use client";

import { useState } from "react";

type Order = {
  id: string;
  amount: number;
  status: string;
  createdAt: string;
  purchasedAt: string | null;
  user: { name: string; email: string };
  template: { name: string; slug: string };
  invitation: { id: string; slug: string } | null;
};

const money = (value: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
const date = (value: string) => new Date(value).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });

export function PurchaseOrders({ initialOrders }: { initialOrders: Order[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  async function update(orderId: string, status: "WAITING_VERIFICATION" | "PAID" | "REJECTED" | "CANCELLED") {
    setBusy(orderId);
    setError("");
    try {
      const response = await fetch("/api/admin/purchases", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Gagal memperbarui pesanan.");
      setOrders((current) => current.map((order) => order.id === orderId ? { ...order, status: result.order.status, purchasedAt: result.order.purchasedAt } : order));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setBusy("");
    }
  }

  return <section className="dashboard-list admin-orders">
    {error && <div className="auth-error">{error}</div>}
    {orders.length === 0 ? <div className="dashboard-empty"><h3>Belum ada pesanan</h3></div> : orders.map((order) => (
      <article key={order.id} className="dashboard-card">
        <div className="eyebrow">ORDER · {({ WAITING_PAYMENT: "Menunggu pembayaran", WAITING_VERIFICATION: "Menunggu verifikasi", PAID: "Lunas", REJECTED: "Ditolak", CANCELLED: "Dibatalkan", PENDING: "Menunggu pembayaran", FAILED: "Gagal", REFUNDED: "Dikembalikan" } as Record<string, string>)[order.status] || order.status}</div>
        <h3>{order.template.name}</h3>
        <p><strong>{order.user.name}</strong> · {order.user.email}</p>
        <p>{money(order.amount)} · {date(order.createdAt)}</p>
        <p className="field-hint">ID: {order.id}</p>
        {order.invitation && <p>Undangan: /i/{order.invitation.slug}</p>}
        {order.status !== "PAID" ? (
          <div className="dashboard-actions">
            {order.status !== "WAITING_VERIFICATION" && <button className="button button-light" disabled={!!busy} onClick={() => update(order.id, "WAITING_VERIFICATION")}>Bukti diterima</button>}
            <button className="button button-dark" disabled={!!busy} onClick={() => update(order.id, "PAID")}>{busy === order.id ? "Menyimpan..." : "Konfirmasi lunas"}</button>
            <button className="button button-light" disabled={!!busy} onClick={() => update(order.id, "REJECTED")}>Tolak</button>
            <button className="button button-light" disabled={!!busy} onClick={() => update(order.id, "CANCELLED")}>Batalkan</button>
          </div>
        ) : <p className="field-hint">Pembayaran telah diverifikasi.</p>}
      </article>
    ))}
  </section>;
}
