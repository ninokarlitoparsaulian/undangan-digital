"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Heart } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [error,setError] = useState("");
  const [loading,setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setLoading(true);
    try {
      const response = await fetch("/api/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password})});
      const data = await response.json();
      if(!response.ok) throw new Error(data.error || "Login gagal.");
      const next=new URLSearchParams(window.location.search).get("next")||"";router.push(next.startsWith("/")&&!next.startsWith("//")?next:"/dashboard"); router.refresh();
    } catch(e) { setError(e instanceof Error ? e.message : "Terjadi kesalahan."); }
    finally { setLoading(false); }
  }

  return <main className="auth-page"><Link href="/" className="auth-back"><ArrowLeft size={15}/> Kembali ke TemuHari</Link><section className="auth-card"><div className="auth-logo"><span className="brand-mark">t.</span><span>temuhari<span className="brand-dot">.</span></span></div><div className="eyebrow auth-eyebrow">WELCOME BACK</div><h1>Senang melihatmu <em>kembali.</em></h1><p>Masuk untuk melanjutkan cerita dan mengelola undanganmu.</p><form onSubmit={submit}><label>Email<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="nama@email.com"/></label><label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Masukkan password"/></label>{error&&<div className="auth-error" role="alert">{error}</div>}<button className="button button-dark auth-submit" disabled={loading}>{loading?"Memproses...":"Masuk ke akun"} <Heart size={15}/></button></form><div className="auth-switch">Belum punya akun? <Link href="/daftar">Daftar sekarang</Link></div></section><span className="auth-foot">Dibuat untuk setiap cerita. · TemuHari</span></main>;
}
