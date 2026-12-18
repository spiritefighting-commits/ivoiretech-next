"use client";
import { useActionState, useState } from "react";
import Link from "next/link";
import { saveProduct } from "../../actions";
import { CATEGORIES, type Product } from "@/lib/catalogue";
import { ProductImage } from "@/components/ProductImage";

type Row = { id?: string; color: string; storage: string; price: string; oldPrice: string; stock: string };

const DEFAULT_SPECS: Record<string, string[]> = {
  phone: ["Stockage", "Mémoire vive", "Écran", "Processeur", "Batterie", "Appareil photo", "Garantie"],
  tablet: ["Écran", "Stockage", "Mémoire vive", "Connectivité", "Garantie"],
  laptop: ["Processeur", "Mémoire vive", "Stockage", "Écran", "Système", "Garantie"],
  tv: ["Taille", "Définition", "Système", "Garantie"],
  watch: ["Taille du boîtier", "Connectivité", "Garantie"],
  buds: ["Autonomie", "Réduction de bruit", "Garantie"],
  printer: ["Type", "Vitesse", "Connectivité", "Garantie"],
  router: ["Norme Wi-Fi", "Ports", "Garantie"],
  accessory: ["Compatibilité", "Garantie"],
};

export function ProductForm({ product }: { product?: Product }) {
  const [state, action, pending] = useActionState(saveProduct, undefined);
  const [category, setCategory] = useState(product?.category ?? "smartphones");
  const kind = CATEGORIES.find((c) => c.slug === category)?.kind ?? "phone";
  const [rows, setRows] = useState<Row[]>(
    product?.variants.map((v) => ({ id: v.id, color: v.color, storage: v.storage ?? "", price: String(v.price), oldPrice: v.oldPrice ? String(v.oldPrice) : "", stock: String(v.stock) })) ??
      [{ color: "", storage: "", price: "", oldPrice: "", stock: "1" }],
  );
  const [specs, setSpecs] = useState(
    product ? product.specs.map((s) => `${s.label} : ${s.value ?? ""}`).join("\n") : DEFAULT_SPECS.phone.map((l) => `${l} : `).join("\n"),
  );
  const [preview, setPreview] = useState<string | null>(null);
  const set = (i: number, k: keyof Row, v: string) => setRows((r) => r.map((x, j) => (j === i ? { ...x, [k]: v } : x)));

  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <input type="hidden" name="originalSlug" value={product?.slug ?? ""} />
      <input type="hidden" name="variants" value={JSON.stringify(rows)} />
      <div className="grid gap-6">
        <section className="grid gap-4 rounded-2xl bg-panel p-6 sm:grid-cols-2">
          <h2 className="font-semibold sm:col-span-2">Informations</h2>
          <label className="text-sm font-semibold">Marque *<input name="brand" required defaultValue={product?.brand} placeholder="Samsung" className="field mt-1" /></label>
          <label className="text-sm font-semibold">Nom du produit *<input name="name" required defaultValue={product?.name} placeholder="Galaxy A15" className="field mt-1" /></label>
          <label className="text-sm font-semibold">Catégorie *
            <select name="category" value={category} onChange={(e) => {
              setCategory(e.target.value);
              if (!product) {
                const k = CATEGORIES.find((c) => c.slug === e.target.value)?.kind ?? "phone";
                setSpecs(DEFAULT_SPECS[k].map((l) => `${l} : `).join("\n"));
              }
            }} className="field mt-1">
              {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </label>
          <label className="text-sm font-semibold">Référence fabricant (modèle)<input name="model" defaultValue={product?.model ?? ""} placeholder="SM-A155F" className="field mt-1" /></label>
          <label className="text-sm font-semibold sm:col-span-2">Description courte<textarea name="summary" defaultValue={product?.summary} rows={2} maxLength={200} placeholder="Une phrase simple qui donne envie." className="field mt-1 py-3" /></label>
        </section>

        <section className="rounded-2xl bg-panel p-6">
          <div className="flex items-center justify-between"><h2 className="font-semibold">Variantes, prix et stock *</h2>
            <button type="button" onClick={() => setRows((r) => [...r, { color: "", storage: "", price: "", oldPrice: "", stock: "1" }])} className="btn btn-ghost !min-h-9 !px-4 text-sm">+ Variante</button></div>
          <p className="mt-1 text-xs text-mute">Prix en FCFA. « Ancien prix » seulement s'il y a une vraie promotion.</p>
          <div className="mt-4 grid gap-3">
            {rows.map((r, i) => (
              <div key={i} className="grid grid-cols-2 gap-2 rounded-xl bg-pearl p-3 sm:grid-cols-[1.2fr_1fr_1fr_1fr_.7fr_auto] sm:items-end">
                <label className="text-xs font-semibold">Couleur<input value={r.color} onChange={(e) => set(i, "color", e.target.value)} required placeholder="Noir" className="field mt-1 !min-h-10" /></label>
                <label className="text-xs font-semibold">Capacité / taille<input value={r.storage} onChange={(e) => set(i, "storage", e.target.value)} placeholder="128 Go" className="field mt-1 !min-h-10" /></label>
                <label className="text-xs font-semibold">Prix<input value={r.price} onChange={(e) => set(i, "price", e.target.value)} required inputMode="numeric" placeholder="95000" className="field mt-1 !min-h-10" /></label>
                <label className="text-xs font-semibold">Ancien prix<input value={r.oldPrice} onChange={(e) => set(i, "oldPrice", e.target.value)} inputMode="numeric" className="field mt-1 !min-h-10" /></label>
                <label className="text-xs font-semibold">Stock<input value={r.stock} onChange={(e) => set(i, "stock", e.target.value)} required inputMode="numeric" className="field mt-1 !min-h-10" /></label>
                <button type="button" disabled={rows.length === 1} onClick={() => setRows((x) => x.filter((_, j) => j !== i))} className="min-h-10 px-2 text-sm text-mute hover:text-[#b3261e] disabled:opacity-30" aria-label="Retirer cette variante">✕</button>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl bg-panel p-6">
          <h2 className="font-semibold">Caractéristiques techniques</h2>
          <p className="mt-1 text-xs text-mute">Une ligne par caractéristique : « Libellé : valeur ». Recopiez la fiche officielle du fabricant. Laissez la valeur vide si vous n'êtes pas sûr : le site affichera « À confirmer ».</p>
          <textarea name="specs" value={specs} onChange={(e) => setSpecs(e.target.value)} rows={8} className="field mt-3 py-3 font-mono text-sm" />
        </section>
      </div>

      <aside className="grid h-fit gap-6">
        <section className="rounded-2xl bg-panel p-6">
          <h2 className="font-semibold">Photo</h2>
          <div className="mt-3 grid aspect-square place-items-center rounded-xl bg-pearl p-4">
            {preview
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={preview} alt="Aperçu" className="h-full w-full object-contain" />
              : <ProductImage p={{ image: product?.image ?? null, kind, tone: product?.tone ?? "#3a3a3c", brand: product?.brand ?? "", name: product?.name ?? "" }} className="h-full w-full" />}
          </div>
          <input name="image" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => { const f = e.target.files?.[0]; setPreview(f ? URL.createObjectURL(f) : null); }} className="mt-3 block w-full text-sm" />
          <p className="mt-1 text-xs text-mute">JPG, PNG ou WebP, 5 Mo max. Fond blanc conseillé.</p>
          {product?.image && <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" name="removeImage" /> Retirer la photo actuelle</label>}
          <label className="mt-4 flex items-center justify-between text-sm">Couleur du dessin (sans photo)<input type="color" name="tone" defaultValue={product?.tone ?? "#3a3a3c"} className="h-9 w-12" /></label>
        </section>
        <section className="grid gap-1 rounded-2xl bg-panel p-6">
          <h2 className="mb-2 font-semibold">Affichage</h2>
          <label className="flex min-h-11 items-center justify-between text-sm">Visible sur le site<input type="checkbox" name="active" defaultChecked={product?.active ?? true} className="h-5 w-5 accent-[#009e60]" /></label>
          <label className="flex min-h-11 items-center justify-between text-sm">Mis en avant sur l'accueil<input type="checkbox" name="featured" defaultChecked={product?.featured} className="h-5 w-5 accent-[#009e60]" /></label>
          <label className="flex min-h-11 items-center justify-between text-sm">Badge « Nouveau »<input type="checkbox" name="isNew" defaultChecked={product?.isNew} className="h-5 w-5 accent-[#009e60]" /></label>
        </section>
        {state?.error && <p role="alert" className="rounded-2xl bg-[#fdecea] p-4 text-sm text-[#b3261e]">{state.error}</p>}
        <div className="grid gap-2">
          <button disabled={pending} className="btn btn-dark w-full disabled:opacity-50">{pending ? "Enregistrement…" : "Enregistrer"}</button>
          <Link href="/admin/produits" className="btn btn-ghost w-full">Annuler</Link>
          {product && <a href={`/produit/${product.slug}`} target="_blank" className="text-center text-sm text-orange-text">Voir sur le site ↗</a>}
        </div>
      </aside>
    </form>
  );
}
