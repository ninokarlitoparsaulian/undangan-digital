import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ACCESS_STATUSES } from "@/lib/order-status";

export const dynamic = "force-dynamic";

export default async function OwnedTemplatesPage() {
  const user = await getSession();
  if (!user) redirect("/masuk");
  const purchases = await prisma.order.findMany({where:{userId:user.id,status:{in:ACCESS_STATUSES}},include:{template:true},orderBy:{confirmedAt:"desc"},distinct:["templateId"]});
  return <main className="dashboard-page"><header className="dashboard-nav"><Link href="/" className="brand"><span className="brand-mark">t.</span><span>temuhari<span className="brand-dot">.</span></span></Link><Link href="/dashboard" className="text-link"><ArrowLeft size={15}/> Dashboard</Link></header><section className="dashboard-welcome"><div className="eyebrow">YOUR PURCHASES</div><h1>Template <em>milikmu.</em></h1><p>Template yang sudah kamu beli dapat digunakan untuk membuat undangan.</p></section>{purchases.length===0?<div className="dashboard-empty"><LockKeyhole size={25}/><h3>Belum ada template</h3><p>Setelah pembelian terverifikasi, template akan tersedia di halaman ini.</p><Link href="/" className="button button-dark">Kembali ke marketplace</Link></div>:<div className="owned-grid owned-grid-page">{purchases.map(p=><article key={p.id}><img src={p.template.previewImage} alt={p.template.name}/><div><strong>{p.template.name}</strong><span>{p.template.category} · {p.totalAmount.toLocaleString("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0})}</span></div></article>)}</div>}</main>;
}
