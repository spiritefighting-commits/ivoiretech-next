import Link from "next/link";
import type { Product } from "@/lib/catalogue";
import { fromPrice } from "@/lib/catalogue";
import { fcfa } from "@/lib/format";
import { ProductImage } from "./ProductImage";

export function ProductCard({ p }: { p: Product }) {
  const v = p.variants.find((x) => x.price === fromPrice(p))!;
  const promo = v.oldPrice ? Math.round((1 - v.price / v.oldPrice) * 100) : 0;
  const inStock = p.variants.some((x) => x.stock > 0);
  return (
    <Link href={`/produit/${p.slug}`} className="group flex flex-col rounded-3xl bg-white p-5 shadow-[0_2px_12px_rgba(16,40,80,0.06)] transition hover:shadow-[0_8px_28px_rgba(16,40,80,0.12)]">
      <div className="flex h-6 gap-2">
        {promo > 0 && <span className="rounded-full bg-[#e6f0fd] px-2.5 py-0.5 text-xs font-semibold text-orange-text">−{promo} %</span>}
        {p.isNew && <span className="rounded-full bg-ink px-2.5 py-0.5 text-xs font-semibold text-white">Nouveau</span>}
      </div>
      <ProductImage p={p} className="mx-auto my-3 h-40 w-full transition group-hover:scale-[1.03]" />
            <h3 className="mt-0.5 line-clamp-2 text-lg font-bold leading-snug tracking-tight">{p.brand} {p.name}</h3>
      <p className="mt-1 line-clamp-2 text-sm text-soft">{p.summary}</p>
      <div className="mt-auto pt-4">
        {p.variants.length > 1 && <p className="text-xs text-mute">À partir de</p>}
        <p className="text-2xl font-extrabold tracking-tight">{new Intl.NumberFormat("fr-FR").format(v.price).replace(/\u202f|\u00a0/g, " ")} <span className="text-sm font-bold">FCFA</span></p>
        {v.oldPrice && <p className="text-sm text-mute line-through">{fcfa(v.oldPrice)}</p>}
        <p className={`mt-1 text-xs font-semibold ${inStock ? "text-green-text" : "text-mute"}`}>{inStock ? "En stock" : "Rupture"}</p>
      </div>
    </Link>
  );
}
