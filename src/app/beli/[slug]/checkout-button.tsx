"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";

export function CheckoutButton({ slug, pending: _pending }: { slug: string; pending: boolean }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function order() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateSlug: slug }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || typeof data.whatsappUrl !== "string") {
        throw new Error(data.error || "Gagal membuat pesanan.");
      }
      window.location.href = data.whatsappUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
      setLoading(false);
    }
  }

  return (
    <>
      {error && <div className="auth-error">{error}</div>}
      <button className="button button-dark full-button" onClick={order} disabled={loading}>
        {loading ? "Menyiapkan pesanan..." : "Pesan via WhatsApp"} <ArrowRight size={16}/>
      </button>
      <p className="field-hint">Pesanan akan tercatat terlebih dahulu. Pembayaran dilakukan melalui transfer manual setelah admin mengirimkan instruksi.</p>
    </>
  );
}
