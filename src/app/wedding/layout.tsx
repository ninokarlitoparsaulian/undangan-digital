import type { ReactNode } from "react";
import Link from "next/link";
import "./wedding.css";
import { logoutAction } from "./actions";

export const metadata = { title: "Undangan Digital" };

export default function WeddingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="wed-shell">
      <header className="wed-header">
        <Link href="/wedding" className="wed-brand">Undangan Digital</Link>
        <nav>
          <Link href="/wedding/dashboard">Pesanan saya</Link>
          <Link href="/wedding/admin">Admin</Link>
          <form action={logoutAction}><button type="submit" className="wed-button">Keluar</button></form>
        </nav>
      </header>
      <main className="wed-main">{children}</main>
    </div>
  );
}
