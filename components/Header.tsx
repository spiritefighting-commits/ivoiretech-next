"use client";
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import { useCart } from "./CartProvider";
import { CATEGORIES } from "@/lib/catalogue";
import { useSettings } from "./SettingsProvider";

const NAV = [
  { href: "/categorie/smartphones", label: "Smartphones" },
  { href: "/categorie/ordinateurs-portables", label: "Ordinateurs" },
  { href: "/categorie/macbook", label: "MacBook" },
  { href: "/categorie/tablettes", label: "Tablettes" },
  { href: "/categorie/televiseurs", label: "TV" },
  { href: "/categorie/audio", label: "Audio" },
  { href: "/categorie/accessoires-tech", label: "Accessoires" },
];

export function Header() {
  const { count } = useCart();
  const settings = useSettings();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-black/5 bg-night/85 backdrop-blur-xl">
      <div className="bg-[#111214] px-4 py-1.5 text-center text-xs text-[#ededee]">
        {settings.announcement} · WhatsApp {settings.phoneDisplay}
      </div>
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4">
        <Link href="/" aria-label="Accueil IvoireTech"><Logo /></Link>
        <nav aria-label="Catégories" className="hidden flex-1 items-center justify-center gap-6 text-sm text-soft lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={path === n.href ? "font-semibold text-ink" : "hover:text-ink"}>{n.label}</Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <Link href="/panier" className="relative inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-pearl" aria-label={`Panier, ${count} article${count > 1 ? "s" : ""}`}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>
            {count > 0 && <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-orange px-1 text-[10px] font-bold text-white">{count}</span>}
          </Link>
          <button className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-pearl lg:hidden" aria-expanded={open} aria-controls="menu-mobile" onClick={() => setOpen(!open)}>
            <span className="sr-only">Menu</span>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">{open ? <path d="M6 6l12 12M18 6 6 18"/> : <path d="M4 8h16M4 16h16"/>}</svg>
          </button>
        </div>
      </div>
      {open && (
        <nav id="menu-mobile" aria-label="Menu mobile" className="border-t border-black/5 bg-panel px-4 pb-6 lg:hidden">
          {CATEGORIES.map((c) => (
            <Link key={c.slug} href={`/categorie/${c.slug}`} onClick={() => setOpen(false)} className="flex min-h-12 items-center border-b border-black/5 text-lg font-semibold">{c.name}</Link>
          ))}
        </nav>
      )}
    </header>
  );
}
