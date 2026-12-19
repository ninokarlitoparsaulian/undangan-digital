import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getAdminUser } from "@/lib/admin";
import { getSession } from "@/lib/auth";
import { getSiteSettings } from "@/lib/settings";
import { SettingsForm } from "./settings-form";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = await getSession();
  if (!session) redirect("/masuk?next=/admin/settings");
  const admin = await getAdminUser();
  if (!admin) notFound();
  const settings = await getSiteSettings();

  return <main className="dashboard-page">
    <header className="dashboard-nav"><Link href="/dashboard" className="text-link"><ArrowLeft size={15}/> Dashboard</Link><span className="brand">admin<span className="brand-dot">.</span></span></header>
    <section className="dashboard-welcome"><div className="eyebrow">ADMIN · PENGATURAN</div><h1>WhatsApp <em>&amp; toko.</em></h1><p>Nomor ini dipakai pelanggan untuk memesan lewat WhatsApp.</p></section>
    <section className="dashboard-section">
      <SettingsForm initial={{
        whatsappNumber: settings.whatsappNumber,
        businessName: settings.businessName,
        defaultWhatsappMessage: settings.defaultWhatsappMessage,
        supportMessage: settings.supportMessage,
      }} />
    </section>
  </main>;
}
