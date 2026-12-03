"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export function LogoutButton() {
  const router = useRouter();
  const [loading,setLoading] = useState(false);
  async function logout() {
    setLoading(true);
    try {
      await fetch("/api/auth/logout",{method:"POST"});
      router.replace("/masuk");
      router.refresh();
    } finally { setLoading(false); }
  }
  return <button className="logout-button" onClick={logout} disabled={loading}><LogOut size={15}/> {loading?"Keluar...":"Keluar"}</button>;
}
