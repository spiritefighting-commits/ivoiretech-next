"use client";
import { useMemo, useState } from "react";
import type { Product } from "@/lib/catalogue";
import { fromPrice } from "@/lib/catalogue";
import { ProductCard } from "./ProductCard";

export function CategoryGrid({ items }: { items: Product[] }) {
  const brands = useMemo(() => [...new Set(items.map((p) => p.brand))], [items]);
  const [brand, setBrand] = useState<string | null>(null);
  const [sort, setSort] = useState("pertinence");
  const shown = useMemo(() => {
    const list = items.filter((p) => !brand || p.brand === brand);
    if (sort === "prix-asc") return [...list].sort((a, b) => fromPrice(a) - fromPrice(b));
    if (sort === "prix-desc") return [...list].sort((a, b) => fromPrice(b) - fromPrice(a));
    return list;
  }, [items, brand, sort]);

  if (items.length === 0)
    return <p className="mt-10 rounded-3xl bg-white shadow-[0_2px_12px_rgba(16,40,80,0.06)] p-10 text-center text-soft">Les produits de cette catégorie arrivent bientôt. Demandez-nous sur WhatsApp.</p>;

  return (
    <>
      <div className="mt-8 flex flex-wrap items-center gap-2">
        <button onClick={() => setBrand(null)} className={`min-h-10 rounded-full px-4 text-sm font-medium ${!brand ? "bg-orange text-white" : "bg-pearl"}`}>Toutes les marques</button>
        {brands.map((b) => (
          <button key={b} onClick={() => setBrand(b)} aria-pressed={brand === b} className={`min-h-10 rounded-full px-4 text-sm font-medium ${brand === b ? "bg-orange text-white" : "bg-pearl"}`}>{b}</button>
        ))}
        <label className="ml-auto flex items-center gap-2 text-sm text-mute">Trier
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="field !min-h-10 !w-auto">
            <option value="pertinence">Pertinence</option>
            <option value="prix-asc">Prix croissant</option>
            <option value="prix-desc">Prix décroissant</option>
          </select>
        </label>
      </div>
      <p className="mt-4 text-sm text-mute">{shown.length} produit{shown.length > 1 ? "s" : ""}</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{shown.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
    </>
  );
}
