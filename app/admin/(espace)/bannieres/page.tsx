import { getAllProducts, getSettings } from "@/lib/store";
import { defaultBanners } from "@/lib/site";
import { BannersForm } from "./BannersForm";

export default async function BannersPage({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const [settings, products, sp] = await Promise.all([getSettings(), getAllProducts(), searchParams]);
  const top = products.find((p) => p.active && p.featured) ?? products.find((p) => p.active);
  const banners = settings.banners ?? defaultBanners(settings, top?.slug ?? null);
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-3xl font-bold tracking-tight">Bannières de l&apos;accueil</h1>
      <p className="mt-2 text-sm text-mute">Elles défilent automatiquement en haut de l&apos;accueil, dans l&apos;ordre ci-dessous (une toutes les 6 secondes).</p>
      {sp.ok && <p role="status" className="mt-4 rounded-2xl bg-[#e7f4ee] p-4 text-sm text-green-text">Bannières enregistrées. L&apos;accueil est à jour.</p>}
      <BannersForm banners={banners} products={products.map((p) => ({ slug: p.slug, label: `${p.brand} ${p.name}`, active: p.active }))} />
    </div>
  );
}
