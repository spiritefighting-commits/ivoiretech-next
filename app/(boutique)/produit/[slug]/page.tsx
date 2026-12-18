import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategory, fromPrice } from "@/lib/catalogue";
import { getProduct, getPublicProducts } from "@/lib/store";
import { ProductBuyBox } from "@/components/ProductBuyBox";
import { ProductCard } from "@/components/ProductCard";
import { SITE } from "@/lib/site";
import { ProductImage } from "@/components/ProductImage";

export async function generateStaticParams() {
  return (await getPublicProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return {};
  return {
    title: `${p.brand} ${p.name}, prix à Abidjan`,
    description: `${p.brand} ${p.name} neuf et garanti chez IvoireTech. ${p.summary} Livraison à Abidjan, paiement à la livraison.`,
    alternates: { canonical: `/produit/${p.slug}` },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const cat = getCategory(p.category);
  const similar = (await getPublicProducts()).filter((x) => x.category === p.category && x.slug !== p.slug).slice(0, 4);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${p.brand} ${p.name}`,
    brand: { "@type": "Brand", name: p.brand },
    ...(p.model ? { mpn: p.model } : {}),
    ...(p.image ? { image: p.image.startsWith("http") ? p.image : `${SITE.url}${p.image}` } : {}),
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "XOF",
      lowPrice: fromPrice(p),
      highPrice: Math.max(...p.variants.map((v) => v.price)),
      availability: p.variants.some((v) => v.stock > 0) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      seller: { "@type": "Organization", name: SITE.name },
    },
  };
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav aria-label="Fil d'Ariane" className="text-sm text-mute">
        <Link href="/" className="hover:text-ink">Accueil</Link> › {cat && <Link href={`/categorie/${cat.slug}`} className="hover:text-ink">{cat.name}</Link>} › {p.name}
      </nav>
      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <div className="flex aspect-square items-center justify-center rounded-3xl bg-white p-10 shadow-[0_2px_12px_rgba(16,40,80,0.06)]">
          <ProductImage p={p} className="h-full w-full" />
        </div>
        <ProductBuyBox p={p} />
      </div>

      <section className="mt-16">
        <h2 className="text-2xl font-bold tracking-tight">Caractéristiques</h2>
        <dl className="mt-4 divide-y divide-black/5 rounded-3xl bg-white px-6 shadow-[0_2px_12px_rgba(16,40,80,0.06)]">
          {p.model && <div className="grid grid-cols-2 py-4"><dt className="text-mute">Modèle</dt><dd className="font-medium">{p.model}</dd></div>}
          {p.specs.map((s) => (
            <div key={s.label} className="grid grid-cols-2 py-4">
              <dt className="text-mute">{s.label}</dt>
              <dd className={s.value ? "font-medium" : "text-mute italic"}>{s.value ?? "À confirmer (fiche constructeur)"}</dd>
            </div>
          ))}
        </dl>
      </section>

      {similar.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-bold tracking-tight">Vous aimerez aussi</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{similar.map((x) => <ProductCard key={x.slug} p={x} />)}</div>
        </section>
      )}
    </div>
  );
}
