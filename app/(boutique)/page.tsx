import Link from "next/link";
import { CATEGORIES } from "@/lib/catalogue";
import { getPublicProducts, getSettings } from "@/lib/store";
import { ProductCard } from "@/components/ProductCard";
import { ProductVisual } from "@/components/ProductVisual";
import { whatsappLink } from "@/lib/site";

export default async function Home() {
  const [PRODUCTS, SITE] = await Promise.all([getPublicProducts(), getSettings()]);
  const promos = PRODUCTS.filter((p) => p.variants.some((v) => v.oldPrice)).slice(0, 4);
  const featured = PRODUCTS.filter((p) => p.featured).slice(0, 4);
  return (
    <>
      <section className="hero-brand text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
          <div>
            <p className="inline-block rounded-full bg-gradient-to-r from-sky to-leaf px-3 py-1 text-xs font-bold uppercase tracking-wide text-navy">Qualité · Garantie · Confiance</p>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight md:text-6xl">La tech en toute <span className="text-brand-gradient">clarté.</span></h1>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-[#c9d6ea]">Smartphones, ordinateurs et accessoires neufs, garantis, au juste prix. En boutique à Treichville ou livrés chez vous.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/categorie/smartphones" className="btn btn-light">Voir les smartphones</Link>
              <a href={whatsappLink(SITE.whatsapp, "Bonjour IvoireTech, je cherche un produit.")} target="_blank" rel="noopener noreferrer" className="btn btn-ghost !border-white/40 !text-white">Demander sur WhatsApp</a>
            </div>
          </div>
          <div className="relative flex h-72 items-end justify-center md:h-96" aria-hidden="true">
            <ProductVisual kind="phone" tone="#2fa7ff" className="h-56 w-40 -rotate-6 md:h-72 md:w-52" />
            <ProductVisual kind="phone" tone="#0b1f3a" className="-mx-16 h-64 w-44 md:h-80 md:w-56" />
            <ProductVisual kind="phone" tone="#17ab67" className="h-56 w-40 rotate-6 md:h-72 md:w-52" />
          </div>
        </div>
        <div className="kita h-2" aria-hidden="true" />
      </section>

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
