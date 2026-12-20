"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/admin", label: "Tableau de bord" },
  { href: "/admin/produits", label: "Produits" },
  { href: "/admin/produits/nouveau", label: "Ajouter un produit" },
  { href: "/admin/factures", label: "Factures" },
  { href: "/admin/bannieres", label: "Bannières de l'accueil" },
  { href: "/admin/reglages", label: "Réglages du site" },
];

export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Administration" className="mt-4 flex gap-1 overflow-x-auto lg:flex-col">
      {ITEMS.map((i) => (
        <Link key={i.href} href={i.href} aria-current={path === i.href ? "page" : undefined}
          className={`flex min-h-10 shrink-0 items-center rounded-xl px-3 text-sm ${path === i.href ? "bg-white/15 font-semibold text-white" : "text-white/80 hover:bg-white/10"}`}>
          {i.label}
        </Link>
      ))}
    </nav>
  );
}
