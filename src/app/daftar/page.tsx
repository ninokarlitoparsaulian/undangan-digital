"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Heart } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [name,setName] = useState("");
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [error,setError] = useState("");
  const [loading,setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setLoading(true);
    try {
      const response = await fetch("/api/auth/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,email,password})});
      const data = await response.json();
      if(!response.ok) throw new Error(data.error || "Pendaftaran gagal.");
      const next=new URLSearchParams(window.location.search).get("next")||"";router.push(next.startsWith("/")&&!next.startsWith("//")?next:"/dashboard"); router.refresh();
    } catch(e) { setError(e instanceof Error ? e.message : "Terjadi kesalahan."); }
    finally { setLoading(false); }
  }

  return <main className="auth-page"><Link href="/" className="auth-back"><ArrowLeft size={15}/> Kembali ke TemuHari</Link><section className="auth-card"><div className="auth-logo"><span className="brand-mark">t.</span><span>temuhari<span className="brand-dot">.</span></span></div><div className="eyebrow auth-eyebrow">START YOUR STORY</div><h1>Buat akun <em>pertamamu.</em></h1><p>Daftar gratis untuk menyimpan dan mengelola undangan digitalmu.</p><form onSubmit={submit}><label>Nama lengkap<input autoComplete="name" required minLength={2} maxLength={80} value={name} onChange={e=>setName(e.target.value)} placeholder="Nama kamu"/></label><label>Email<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="nama@email.com"/></label><label>Password<input type="password" autoComplete="new-password" required minLength={10} maxLength={72} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Minimal 10 karakter"/><small className="field-hint">Gunakan minimal 10 karakter.</small></label>{error&&<div className="auth-error" role="alert">{error}</div>}<button className="button button-dark auth-submit" disabled={loading}>{loading?"Membuat akun...":"Buat akun"} <Heart size={15}/></button></form><div className="auth-switch">Sudah punya akun? <Link href="/masuk">Masuk</Link></div></section><span className="auth-foot">Dibuat untuk setiap cerita. · TemuHari</span></main>;
}
