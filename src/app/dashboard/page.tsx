import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, Heart, LogOut, Plus, Sparkles } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getSession();
  if (!user) redirect("/masuk");

  const [purchases,invitations] = await Promise.all([
    prisma.templatePurchase.findMany({where:{userId:user.id,status:"PAID"},include:{template:true},orderBy:{purchasedAt:"desc"}}),
    prisma.invitation.findMany({where:{ownerId:user.id},include:{template:true,_count:{select:{guests:true}}},orderBy:{updatedAt:"desc"}}),
  ]);

  return <main className="dashboard-page"><header className="dashboard-nav"><Link href="/" className="brand"><span className="brand-mark">t.</span><span>temuhari<span className="brand-dot">.</span></span></Link><div><span className="dashboard-user">{user.name}</span><form action="/api/auth/logout" method="post"><button className="logout-button"><LogOut size={15}/> Keluar</button></form></div></header><section className="dashboard-welcome"><div className="eyebrow"><span className="eyebrow-line"/> YOUR PERSONAL SPACE</div><h1>Halo, {user.name.split(" ")[0]}. <em>Selamat datang.</em></h1><p>Semua cerita dan undanganmu dimulai dari sini.</p></section><section className="dashboard-stats"><article><span>Template dimiliki</span><strong>{purchases.length}</strong></article><article><span>Undangan dibuat</span><strong>{invitations.length}</strong></article><article><span>Undangan dipublikasikan</span><strong>{invitations.filter(i=>i.isPublished).length}</strong></article></section><section className="dashboard-section"><div className="dashboard-section-head"><div><span className="eyebrow">YOUR INVITATIONS</span><h2>Undangan saya</h2></div><Link className="button button-dark" href="/koleksi"><Plus size={15}/> Buat undangan</Link></div>{invitations.length===0?<div className="dashboard-empty"><span><Heart size={23}/></span><h3>Belum ada undangan</h3><p>Mulai dengan memilih desain yang paling mewakili ceritamu.</p><Link className="text-link" href="/koleksi">Jelajahi template <ArrowUpRight size={15}/></Link></div>:<div className="dashboard-list">{invitations.map(inv=><article key={inv.id}><div><strong>{inv.title}</strong><span>{inv.template.name} · {inv._count.guests} tamu · {inv.isPublished?"Dipublikasikan":"Draft"}</span></div><Link href={`/dashboard/undangan/${inv.id}`}>Kelola <ArrowUpRight size={14}/></Link></article>)}</div>}</section><section className="dashboard-section"><div className="dashboard-section-head"><div><span className="eyebrow">YOUR COLLECTION</span><h2>Template yang dimiliki</h2></div></div>{purchases.length===0?<div className="dashboard-empty compact"><Sparkles size={22}/><p>Template yang sudah dibeli akan muncul di sini.</p><Link href="/koleksi" className="text-link">Lihat marketplace <ArrowUpRight size={15}/></Link></div>:<div className="owned-grid">{purchases.map(p=><article key={p.id}><img src={p.template.previewImage} alt={p.template.name}/><div><strong>{p.template.name}</strong><span>Pembelian berhasil</span></div></article>)}</div>}</section><footer className="dashboard-footer">© 2026 TemuHari · Dibuat untuk setiap cerita.</footer></main>;
}
