import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2, Clock3, XCircle } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { applyTransactionStatus, fetchTransactionStatus, isMidtransConfigured } from "@/lib/midtrans";

export const dynamic = "force-dynamic";

/** Midtrans redirects here after Snap. We re-check the status with Midtrans; query params are never trusted. */
export default async function PaymentFinishPage({ searchParams }: { searchParams: Promise<{ order_id?: string }> }) {
  const user = await getSession();
  const { order_id } = await searchParams;
  const orderId = typeof order_id === "string" ? order_id.slice(0, 100) : "";
  if (!user) redirect(`/masuk?next=${encodeURIComponent(`/pembayaran/selesai?order_id=${orderId}`)}`);

  const lookup = () => prisma.payment.findFirst({
    where: { providerReference: orderId, purchase: { userId: user.id } },
    select: { paymentUrl: true, purchase: { select: { status: true, template: { select: { name: true, slug: true } } } } },
  });
  let payment = orderId ? await lookup() : null;

  // If the webhook hasn't arrived yet (or can't reach this server), sync once from Midtrans.
  if (payment && payment.purchase.status === "PENDING" && isMidtransConfigured()) {
    const status = await fetchTransactionStatus(orderId).catch(() => null);
    if (status) { await applyTransactionStatus(status); payment = await lookup(); }
  }

  const state = payment?.purchase.status;
  return <main className="dashboard-page">
    <header className="dashboard-nav"><Link href="/" className="brand"><span className="brand-mark">t.</span><span>temuhari<span className="brand-dot">.</span></span></Link><Link href="/dashboard" className="text-link">Dashboard</Link></header>
    <section className="dashboard-empty payment-result">
      {!payment ? <><XCircle size={30}/><h3>Transaksi tidak ditemukan</h3><p>Periksa kembali status pembelian di dashboard.</p><Link className="button button-dark" href="/dashboard">Ke dashboard</Link></>
      : state === "PAID" ? <><CheckCircle2 size={30}/><h3>Pembayaran berhasil</h3><p>Template <strong>{payment.purchase.template.name}</strong> sudah menjadi milikmu.</p><Link className="button button-dark" href="/dashboard/undangan/baru">Buat undangan sekarang</Link></>
      : state === "PENDING" ? <><Clock3 size={30}/><h3>Menunggu pembayaran</h3><p>Selesaikan pembayaran {payment.purchase.template.name}. Template aktif otomatis setelah pembayaran diterima.</p>{payment.paymentUrl && <a className="button button-dark" href={payment.paymentUrl}>Lanjutkan pembayaran</a>}<Link className="text-link" href={`/pembayaran/selesai?order_id=${encodeURIComponent(orderId)}`}>Cek ulang status</Link></>
      : <><XCircle size={30}/><h3>Pembayaran tidak berhasil</h3><p>Transaksi dibatalkan, ditolak, atau kedaluwarsa.</p><Link className="button button-dark" href={`/beli/${payment.purchase.template.slug}`}>Coba bayar lagi</Link></>}
    </section>
  </main>;
}
