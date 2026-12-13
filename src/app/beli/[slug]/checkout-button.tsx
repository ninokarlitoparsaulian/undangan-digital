"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";

export function CheckoutButton({ slug, pending }: { slug: string; pending: boolean }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function pay() {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ templateSlug: slug }) });
      const data = await response.json().catch(() => ({}));
      if (response.status === 409 && data.owned) { window.location.reload(); return; }
      if (!response.ok || typeof data.redirectUrl !== "string") throw new Error(data.error || "Gagal memulai pembayaran.");
      window.location.href = data.redirectUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
      setLoading(false);
    }
  }

  return <>
    {pending && <p className="field-hint">Ada pembayaran yang belum selesai. Menekan tombol di bawah akan membuat tagihan baru.</p>}
    {error && <div className="auth-error">{error}</div>}
    <button className="button button-dark full-button" onClick={pay} disabled={loading}>{loading ? "Mengarahkan ke pembayaran..." : "Bayar sekarang"} <ArrowRight size={16}/></button>
  </>;
}
