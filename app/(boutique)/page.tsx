import Link from "next/link";
import { CATEGORIES } from "@/lib/catalogue";
import { getPublicProducts, getSettings } from "@/lib/store";
import { ProductCard } from "@/components/ProductCard";
import { ProductVisual } from "@/components/ProductVisual";
import { HeroCarousel } from "@/components/HeroCarousel";
import { defaultBanners } from "@/lib/site";
import { HeroSlide } from "@/components/HeroSlide";

export default async function Home() {
  const [PRODUCTS, SITE] = await Promise.all([getPublicProducts(), getSettings()]);
  const promos = PRODUCTS.filter((p) => p.variants.some((v) => v.oldPrice)).slice(0, 4);
  const featured = PRODUCTS.filter((p) => p.featured).slice(0, 4);
  const top = featured[0] ?? PRODUCTS[0];
  const banners = (SITE.banners ?? defaultBanners(SITE, top?.slug ?? null))
    .filter((b) => b.active && (!b.product || PRODUCTS.some((p) => p.slug === b.product)));
  return (
    <>
      {banners.length > 0 && <HeroCarousel slides={banners.map((b, k) => (
        <HeroSlide key={b.id} b={b} product={b.product ? PRODUCTS.find((p) => p.slug === b.product) : undefined} whatsapp={SITE.whatsapp} first={k === 0} />
      ))} />}

      <section className="mx-auto max-w-6xl px-4 pt-16">
        <h2 className="text-3xl font-bold tracking-tight">Nos catégories</h2>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map((c) => (
            <Link key={c.slug} href={`/categorie/${c.slug}`} className="flex flex-col items-center rounded-3xl bg-white p-4 text-center shadow-[0_2px_12px_rgba(16,40,80,0.06)] transition hover:shadow-[0_8px_28px_rgba(16,40,80,0.12)]">
              <ProductVisual kind={c.kind} tone="#3a3a3c" className="h-16 w-20" />
              <span className="mt-2 text-sm font-semibold leading-tight">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {promos.length > 0 && <section className="mx-auto max-w-6xl px-4 pt-20">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-3xl font-bold tracking-tight">Promotions de la semaine</h2>
          <Link href="/categorie/smartphones" className="text-sm font-medium text-orange-text">Tout voir ›</Link>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{promos.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
      </section>}

      <section className="mx-auto mt-20 grid max-w-6xl gap-4 px-4 md:grid-cols-2">
        <div className="rounded-3xl bg-navy p-10 text-white">
          <p className="text-sm font-semibold text-sky">Ordinateurs</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight">Travaillez et étudiez sereinement.</h2>
          <Link href="/categorie/ordinateurs-portables" className="btn btn-light mt-6">Voir les ordinateurs</Link>
          <ProductVisual kind="laptop" tone="#a7b3c2" className="mt-6 h-44 w-full" />
        </div>
        <div className="rounded-3xl bg-[#e7f4ee] p-10">
          <p className="text-sm font-semibold text-green-text">Maison</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight">Le grand écran pour toute la famille.</h2>
          <Link href="/categorie/televiseurs" className="btn btn-dark mt-6">Voir les TV</Link>
          <ProductVisual kind="tv" tone="#1f2a44" className="mt-6 h-44 w-full" />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-20">
        <h2 className="text-3xl font-bold tracking-tight">Les plus demandés</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{featured.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
      </section>

      <section className="mx-auto mt-20 max-w-6xl px-4">
        <div className="grid gap-4 rounded-3xl bg-white p-8 shadow-[0_2px_12px_rgba(16,40,80,0.06)] sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Produits garantis", "Neufs, avec facture."],
            ["Livraison à Abidjan", "Frais selon la commune."],
            ["Paiement à la livraison", "Vous payez à réception."],
            ["Conseil sur WhatsApp", SITE.phoneDisplay],
          ].map(([t, d]) => (
            <div key={t}><p className="font-semibold">{t}</p><p className="mt-1 text-sm text-soft">{d}</p></div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-20">
        <div className="rounded-3xl bg-white p-8 text-center shadow-[0_2px_12px_rgba(16,40,80,0.06)]">
          <h2 className="text-2xl font-bold tracking-tight">Venez nous voir</h2>
          <p className="mt-2 text-soft">{SITE.address}</p>
          <p className="mt-1 text-sm text-mute">Horaires : {SITE.hours}</p>
        </div>
      </section>
    </>
  );
}
