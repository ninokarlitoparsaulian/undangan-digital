"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";

type Product = { id: string; name: string; description: string | null; price: number; label: string };

// Mengirim pesanan lalu mengarahkan pelanggan ke WhatsApp admin dengan pesan yang sudah terisi.
export function OrderForm({ templateSlug, products, defaultName, email }: { templateSlug: string; products: Product[]; defaultName: string; email: string }) {
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  const [name, setName] = useState(defaultName);
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function order(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateSlug, productId, customerName: name, customerPhone: phone }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.whatsappUrl) {
        setError(data.error || "Pesanan gagal dibuat. Coba lagi.");
        setLoading(false);
        return;
      }
      window.location.href = data.whatsappUrl;
    } catch {
      setError("Tidak dapat terhubung. Periksa koneksi kamu.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={order} className="stack">
      <fieldset className="radio-row">
        <legend>Pilih paket</legend>
        {products.map(p => (
          <label key={p.id}>
            <input type="radio" name="product" value={p.id} checked={productId === p.id} onChange={() => setProductId(p.id)} />
            <span><strong>{p.name}</strong> · {p.label}{p.description ? <small> — {p.description}</small> : null}</span>
          </label>
        ))}
      </fieldset>
      <label>
        Nama lengkap
        <input value={name} onChange={e => setName(e.target.value)} maxLength={80} required />
      </label>
      <label>
        Nomor WhatsApp
        <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="081234567890" inputMode="tel" required />
      </label>
      <label>
        Email akun
        <input value={email} disabled />
      </label>
      {error && <div className="auth-error">{error}</div>}
      <button className="button button-dark full-button" type="submit" disabled={loading || !productId}>
        {loading ? "Menyiapkan pesanan..." : <>Pesan via WhatsApp <ArrowRight size={15}/></>}
      </button>
    </form>
  );
}
