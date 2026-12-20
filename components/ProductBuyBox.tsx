"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { mainImage, variantImage, type Product } from "@/lib/catalogue";
import { ProductImage } from "./ProductImage";
import { fcfa } from "@/lib/format";
import { whatsappLink } from "@/lib/site";
import { useCart } from "./CartProvider";
import { useSettings } from "./SettingsProvider";

export function ProductBuyBox({ p }: { p: Product }) {
  const { add } = useCart();
  const settings = useSettings();
  const colors = [...new Set(p.variants.map((v) => v.color))];
  const [color, setColor] = useState(colors[0]);
  const storages = [...new Set(p.variants.filter((v) => v.color === color).map((v) => v.storage).filter(Boolean))] as string[];
  const [storage, setStorage] = useState<string | undefined>(storages[0]);
  const v = useMemo(
    () => p.variants.find((x) => x.color === color && (!storage || x.storage === storage)) ?? p.variants.find((x) => x.color === color)!,
    [p, color, storage],
  );
  const [added, setAdded] = useState(false);
  const [shown, setShown] = useState<string | null>(null);
  const current = shown ?? variantImage(p, v);
  const thumbs = [...new Set([mainImage(p), ...p.variants.map((x) => x.image)].filter(Boolean) as string[])];
  const label = [v.color, v.storage].filter(Boolean).join(", ");
  const msg = `Bonjour IvoireTech, je souhaite commander : ${p.brand} ${p.name} (${label}) à ${fcfa(v.price)}. Est-il disponible ?`;

  return (
    <>
    <div>
      <div className="flex aspect-square items-center justify-center rounded-3xl bg-white p-10 shadow-[0_2px_12px_rgba(16,40,80,0.06)]">
        <ProductImage p={p} src={current} className="h-full w-full" />
      </div>
      {thumbs.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {thumbs.map((t) => (
            <button key={t} onClick={() => setShown(t)} aria-label="Voir cette photo" aria-pressed={t === current}
              className={`h-16 w-16 rounded-xl bg-white p-1 ${t === current ? "ring-2 ring-orange" : "ring-1 ring-line"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={t} alt="" className="h-full w-full object-contain" />
            </button>
          ))}
        </div>
      )}
    </div>
    <div>
      <p className="text-sm font-medium text-mute">{p.brand}</p>
      <h1 className="mt-1 text-4xl font-bold tracking-tight">{p.name}</h1>
      <p className="mt-3 text-lg text-soft">{p.summary}</p>
      <p className="mt-6 text-3xl font-bold">{fcfa(v.price)}</p>
      {v.oldPrice && <p className="text-mute line-through">{fcfa(v.oldPrice)}</p>}
      <p className={`mt-2 text-sm font-semibold ${v.stock > 0 ? (v.stock < 5 ? "text-[#b45309]" : "text-green-text") : "text-mute"}`}>
        {v.stock === 0 ? "Rupture de stock" : v.stock < 5 ? `Plus que ${v.stock} en stock` : "En stock"}
      </p>

      <fieldset className="mt-8">
        <legend className="text-sm font-semibold">Couleur : <span className="font-normal text-soft">{color}</span></legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {colors.map((c) => (
            <button key={c} onClick={() => { setShown(null); setColor(c); setStorage(p.variants.find((x) => x.color === c)?.storage); }} aria-pressed={c === color}
              className={`min-h-11 rounded-full border px-4 text-sm font-medium ${c === color ? "border-orange border-2" : "border-line"}`}>{c}</button>
          ))}
        </div>
      </fieldset>

      {storages.length > 0 && (
        <fieldset className="mt-6">
          <legend className="text-sm font-semibold">Capacité</legend>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {storages.map((s) => {
              const sv = p.variants.find((x) => x.color === color && x.storage === s)!;
              return (
                <button key={s} onClick={() => { setShown(null); setStorage(s); }} aria-pressed={s === storage}
                  className={`rounded-2xl border p-3 text-left ${s === storage ? "border-orange border-2" : "border-line"}`}>
                  <span className="block font-semibold">{s}</span><span className="text-sm text-mute">{fcfa(sv.price)}</span>
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      <div className="mt-8 grid gap-3">
        <button disabled={v.stock === 0} onClick={() => { add({ slug: p.slug, variantId: v.id, brand: p.brand, name: p.name, label, price: v.price }); setAdded(true); }} className="btn btn-orange w-full disabled:opacity-40">Ajouter au panier</button>
        <a href={whatsappLink(settings.whatsapp, msg)} target="_blank" rel="noopener noreferrer" className="btn btn-wa w-full">Commander sur WhatsApp</a>
        {added && <p role="status" className="text-center text-sm text-green-text">Ajouté au panier. <Link href="/panier" className="font-semibold underline">Voir le panier</Link></p>}
      </div>

      <ul className="mt-8 space-y-2 text-sm text-soft">
        <li>Retrait gratuit en boutique à Treichville</li>
        <li>Livraison à Abidjan, frais selon la commune</li>
        <li>Paiement à la livraison</li>
      </ul>
    </div>
    </>
  );
}
