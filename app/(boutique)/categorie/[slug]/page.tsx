import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATEGORIES, getCategory } from "@/lib/catalogue";
import { getPublicProducts } from "@/lib/store";
import { CategoryGrid } from "@/components/CategoryGrid";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = getCategory((await params).slug);
  if (!c) return {};
  return {
    title: `${c.name} à Abidjan, prix en FCFA`,
    description: `${c.name} neufs et garantis chez IvoireTech, Treichville. ${c.blurb} Livraison à Abidjan et commande sur WhatsApp.`,
    alternates: { canonical: `/categorie/${c.slug}` },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const c = getCategory((await params).slug);
  if (!c) notFound();
  const items = (await getPublicProducts()).filter((p) => p.category === c.slug);
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <nav aria-label="Fil d'Ariane" className="text-sm text-mute"><Link href="/" className="hover:text-ink">Accueil</Link> › {c.name}</nav>
      <h1 className="mt-2 text-4xl font-bold tracking-tight">{c.name}</h1>
      <p className="mt-2 text-lg text-soft">{c.blurb}</p>
      <CategoryGrid items={items} />
    </div>
  );
}
