import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { logout } from "../actions";
import { Logo } from "@/components/Logo";
import { AdminNav } from "./AdminNav";

export const metadata: Metadata = { title: "Administration", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="min-h-screen bg-pearl lg:flex">
      <aside className="bg-[#111214] p-4 text-white lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:shrink-0">
        <Link href="/admin" className="block px-2 py-2"><Logo dark /></Link>
        <p className="px-2 text-xs text-white/50">Administration</p>
        <AdminNav />
        <div className="mt-4 border-t border-black/5 pt-4 lg:absolute lg:bottom-4 lg:left-4 lg:right-4">
          <a href="/" target="_blank" className="flex min-h-10 items-center rounded-xl px-3 text-sm text-white/80 hover:bg-white/10">Voir le site ↗</a>
          <form action={logout}><button className="flex min-h-10 w-full items-center rounded-xl px-3 text-sm text-white/80 hover:bg-white/10">Se déconnecter</button></form>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-4 sm:p-8">{children}</main>
    </div>
  );
}
