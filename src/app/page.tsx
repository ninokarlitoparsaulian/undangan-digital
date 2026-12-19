"use client";

import { useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, Check, ChevronDown, Clock3, Heart, Menu, Play, Search, ShieldCheck, Sparkles, Star, WandSparkles, X } from "lucide-react";

type Template = {
  id: number; slug: string; name: string; category: string; price: number; originalPrice?: number;
  style: string; image: string; badge?: string; rating: string; sold: string; description: string;
};

const templates: Template[] = [
  { id:1, slug:"the-ivory-affair", name:"The Ivory Affair", category:"Elegan", price:149000, originalPrice:199000, style:"Minimal · Timeless", image:"https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=85", badge:"Bestseller", rating:"4.9", sold:"1.2k+", description:"Nuansa ivory yang lembut, tipografi klasik, dan detail floral untuk perayaan yang anggun." },
  { id:2, slug:"garden-of-love", name:"Garden of Love", category:"Floral", price:129000, style:"Botanical · Romantic", image:"https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1000&q=85", badge:"Favorit", rating:"5.0", sold:"890+", description:"Terinspirasi dari taman yang sedang mekar. Hangat, romantis, dan penuh sentuhan alam." },
  { id:3, slug:"modern-muse", name:"Modern Muse", category:"Minimalis", price:99000, style:"Modern · Clean", image:"https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1000&q=85", rating:"4.8", sold:"760+", description:"Tata letak bersih dan modern untuk pasangan yang menyukai kesederhanaan." },
  { id:4, slug:"golden-heritage", name:"Golden Heritage", category:"Tradisional", price:179000, style:"Cultural · Luxury", image:"https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1000&q=85", badge:"Premium", rating:"4.9", sold:"540+", description:"Perpaduan ornamen tradisional dan kemewahan modern yang berkarakter." },
  { id:5, slug:"sage-serenity", name:"Sage & Serenity", category:"Floral", price:119000, style:"Earthy · Soft", image:"https://images.unsplash.com/photo-1465495976277-4387d4b0e4a6?auto=format&fit=crop&w=1000&q=85", rating:"4.9", sold:"680+", description:"Palet sage green dan elemen organik untuk suasana yang tenang dan intim." },
  { id:6, slug:"noir-elegance", name:"Noir Élégance", category:"Elegan", price:159000, style:"Editorial · Bold", image:"https://images.unsplash.com/photo-1507504031003-b417219a0fde?auto=format&fit=crop&w=1000&q=85", rating:"4.8", sold:"430+", description:"Tampilan editorial yang tegas, sophisticated, dan tak lekang oleh waktu." },
];

const categories = ["Semua", "Elegan", "Minimalis", "Floral", "Tradisional"];
const formatPrice = (price:number) => new Intl.NumberFormat("id-ID", { style:"currency", currency:"IDR", maximumFractionDigits:0 }).format(price);

export default function Home() {
  const [category, setCategory] = useState("Semua");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Template | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [saved, setSaved] = useState<number[]>([]);
  const filtered = useMemo(() => templates.filter(t => (category === "Semua" || t.category === category) && (t.name.toLowerCase().includes(query.toLowerCase()) || t.style.toLowerCase().includes(query.toLowerCase()))), [category, query]);

  const toggleSaved = (id:number) => setSaved(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev,id]);

  return (
    <main>
      <div className="announcement"><Sparkles size={13}/> Rayakan momen spesial dengan desain yang bercerita <span>Jelajahi koleksi <ArrowUpRight size={13}/></span></div>
      <header className="navbar">
        <a className="brand" href="#"><span className="brand-mark">t.</span><span>temuhari<span className="brand-dot">.</span></span></a>
        <nav className={mobileOpen ? "nav-links open" : "nav-links"}>
          <a href="#koleksi" onClick={()=>setMobileOpen(false)}>Jelajahi</a><a href="#cara-kerja" onClick={()=>setMobileOpen(false)}>Cara kerja</a><a href="#keunggulan" onClick={()=>setMobileOpen(false)}>Keunggulan</a><a href="/backdrop" onClick={()=>setMobileOpen(false)}>Backdrop</a>
        </nav>
        <div className="nav-actions"><a className="login-link" href="/masuk">Masuk</a><a className="button button-dark nav-cta" href="#koleksi">Mulai buat undangan <ArrowUpRight size={15}/></a><button className="mobile-toggle" onClick={()=>setMobileOpen(!mobileOpen)} aria-label="Buka menu">{mobileOpen?<X/>:<Menu/>}</button></div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line"/> THE ART OF CELEBRATING LOVE</div>
          <h1>Setiap kisah cinta<br/>layak punya <em>cerita.</em></h1>
          <p className="hero-description">Undangan digital yang dirancang dengan sepenuh hati. Pilih desain, personalisasikan ceritamu, lalu bagikan kebahagiaan ke orang-orang tersayang.</p>
          <div className="hero-actions"><a className="button button-dark" href="#koleksi">Temukan desainmu <ArrowRight size={16}/></a><a className="text-link" href="#cara-kerja"><span className="play-icon"><Play size={12} fill="currentColor"/></span> Lihat cara kerja</a></div>
          <div className="hero-proof"><div className="avatar-stack"><span>R</span><span>A</span><span>N</span><span>+</span></div><div><div className="proof-stars"><Star/><Star/><Star/><Star/><Star/></div><p><strong>2.400+</strong> pasangan telah merayakan bersama kami</p></div></div>
        </div>
        <div className="hero-visual">
          <div className="hero-image-main"><div className="hero-image-overlay"><span>THE WEDDING OF</span><strong>Alana & Raka</strong><i>Save the date · 18.08.2027</i></div></div>
          <div className="floating-note"><span className="note-icon"><Heart size={17}/></span><div><strong>Dibuat untuk kisahmu</strong><small>Personal, unik, berkesan.</small></div></div>
          <div className="hero-stamp"><span>MADE WITH</span><Heart size={18} fill="currentColor"/><span>LOVE</span></div>
          <div className="hero-image-small"></div>
        </div>
        <div className="hero-bottom"><span>01 — 06</span><div className="hero-progress"><i/></div><span>DESAIN UNTUK MOMENMU</span></div>
      </section>

      <section className="trust-strip" id="keunggulan"><div><ShieldCheck/><span>Desain premium & responsif</span></div><div><WandSparkles/><span>Mudah dipersonalisasi</span></div><div><Clock3/><span>Aktif dalam hitungan menit</span></div><div><Heart/><span>Kenangan yang lebih bermakna</span></div></section>

      <section className="collection section-wrap" id="koleksi">
        <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> THE COLLECTION</div><h2>Temukan yang <em>paling kamu.</em></h2><p>Kurasi desain istimewa untuk cerita yang tak akan sama.</p></div><a className="text-link desktop-link" href="#semua-template">Lihat semua koleksi <ArrowUpRight size={16}/></a></div>
        <div className="catalog-tools"><div className="category-list">{categories.map(c=><button key={c} className={category===c?"category active":"category"} onClick={()=>setCategory(c)}>{c}</button>)}</div><label className="search-box"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Cari desain impianmu..."/>{query&&<button onClick={()=>setQuery("")} aria-label="Hapus pencarian"><X size={14}/></button>}</label></div>
        <div className="template-grid">
          {filtered.map(t=><article className="template-card" key={t.id}>
            <div className="template-image" style={{backgroundImage:`url("${t.image}")`}} onClick={()=>setSelected(t)} role="button" tabIndex={0} onKeyDown={e=>e.key==="Enter"&&setSelected(t)} aria-label={`Preview ${t.name}`}>
              {t.badge&&<span className="template-badge">{t.badge}</span>}<button className={saved.includes(t.id)?"save-button saved":"save-button"} onClick={e=>{e.stopPropagation();toggleSaved(t.id)}} aria-label="Simpan template"><Heart size={17} fill={saved.includes(t.id)?"currentColor":"none"}/></button><button className="preview-button" onClick={e=>{e.stopPropagation();setSelected(t)}}><Play size={12} fill="currentColor"/> Preview desain</button>
            </div>
            <div className="template-info"><div><span className="template-style">{t.style}</span><h3>{t.name}</h3></div><div className="template-rating"><Star size={13} fill="currentColor"/> {t.rating}</div></div>
            <div className="template-meta"><span>{t.sold} terjual</span><div><strong>{formatPrice(t.price)}</strong>{t.originalPrice&&<del>{formatPrice(t.originalPrice)}</del>}</div></div>
          </article>)}
          {filtered.length===0&&<div className="empty-state"><Search size={25}/><h3>Desain belum ditemukan</h3><p>Coba kata kunci atau kategori lainnya.</p><button className="text-link" onClick={()=>{setQuery("");setCategory("Semua")}}>Reset pencarian</button></div>}
        </div>
        <div className="collection-bottom"><span>Menampilkan {filtered.length} dari {templates.length} desain pilihan</span><a className="button button-outline" href="#semua-template">Jelajahi semua desain <ArrowRight size={15}/></a></div>
      </section>

      <section className="story-section" id="cara-kerja"><div className="story-image"><div className="story-caption"><span>YOUR MOMENT, YOUR STORY</span><strong>Made to be remembered.</strong></div></div><div className="story-copy"><div className="eyebrow"><span className="eyebrow-line"/> SIMPLE, JUST LIKE THAT</div><h2>Dari inspirasi<br/>jadi <em>perayaan.</em></h2><p>Tidak perlu keahlian desain. Kami siapkan detailnya, kamu yang menghidupkan ceritanya.</p><div className="steps"><div className="step"><span>01</span><div><strong>Pilih desain favorit</strong><p>Temukan template yang paling mewakili gayamu.</p></div></div><div className="step"><span>02</span><div><strong>Personalisasikan ceritamu</strong><p>Isi detail acara, foto, musik, dan pesan spesial.</p></div></div><div className="step"><span>03</span><div><strong>Bagikan kebahagiaan</strong><p>Publikasikan undangan dan bagikan ke tamu.</p></div></div></div><a className="button button-dark" href="#koleksi">Mulai perjalananmu <ArrowRight size={16}/></a></div></section>

      <section className="partner-band" id="backdrop"><div><span className="eyebrow">PARTNER · MUMTAZ PROJECT</span><h2>Undangan sudah siap? <em>Lengkapi dengan backdrop.</em></h2><p>Backdrop dan dekorasi wedding, lamaran, ulang tahun, hingga tasyakuran di Jabodetabek bersama rekanan kami, Mumtaz Project.</p></div><a className="button button-dark" href="/backdrop">Lihat portofolio & pesan <ArrowRight size={16}/></a></section>
      <section className="closing-cta"><div className="eyebrow"><span className="eyebrow-line"/> YOUR STORY STARTS HERE</div><h2>Momen spesialmu,<br/><em>layak dirayakan.</em></h2><p>Mulai dengan desain yang tepat. Sisanya, biarkan cinta yang bercerita.</p><a className="button button-light" href="#koleksi">Temukan undanganmu <ArrowUpRight size={16}/></a><span className="cta-flower">✳</span></section>
      <footer className="footer"><a className="brand" href="#"><span className="brand-mark">t.</span><span>temuhari<span className="brand-dot">.</span></span></a><span>© 2026 TemuHari. Dibuat untuk setiap cerita.</span><div><a href="#koleksi">Koleksi</a><a href="#cara-kerja">Cara kerja</a><a href="mailto:halo@temuhari.id">Hubungi kami</a></div></footer>

      {selected&&<div className="modal-backdrop" onClick={()=>setSelected(null)}><div className="preview-modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setSelected(null)} aria-label="Tutup preview"><X/></button><div className="modal-image" style={{backgroundImage:`url("${selected.image}")`}}><div className="modal-invite"><span>THE WEDDING OF</span><strong>Alana <i>&</i> Raka</strong><small>18 . 08 . 2027</small></div></div><div className="modal-details"><span className="template-style">{selected.style}</span><h3>{selected.name}</h3><p>{selected.description}</p><div className="modal-price"><strong>{formatPrice(selected.price)}</strong><span><Star size={14} fill="currentColor"/> {selected.rating} · {selected.sold} terjual</span></div><button className="button button-dark full-button" onClick={()=>{window.location.href=`/beli/${selected.slug}`}}>Pilih template ini <ArrowRight size={16}/></button><small className="demo-note"><Check size={13}/> Pesan via WhatsApp, pembayaran dikonfirmasi admin</small></div></div></div>}
    </main>
  );
}
