"use client";
import { useActionState, useState } from "react";
import { saveBanners } from "../../actions";
import type { Banner } from "@/lib/site";
import { shrinkInput } from "@/lib/compress-image";

type Row = Banner & { k: string; preview?: string };
const key = () => Math.random().toString(36).slice(2, 10);
const blank = (): Row => ({ k: key(), id: "", active: true, tag: "", title: "", highlight: "", text: "", ctaLabel: "", ctaHref: "", image: null, product: null, visual: "phones" });

export function BannersForm({ banners, products }: { banners: Banner[]; products: { slug: string; label: string; active: boolean }[] }) {
  const [state, action, pending] = useActionState(saveBanners, undefined);
  const [rows, setRows] = useState<Row[]>(banners.map((b) => ({ ...b, k: key() })));
  const set = <K extends keyof Row>(i: number, k: K, v: Row[K]) => setRows((r) => r.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const move = (i: number, d: number) => setRows((r) => { const c = [...r]; const [x] = c.splice(i, 1); c.splice(i + d, 0, x); return c; });

  return (
    <form action={action} className="mt-6 grid gap-4">
      <input type="hidden" name="banners" value={JSON.stringify(rows.map(({ preview: _p, ...r }) => r))} />
      {rows.map((r, i) => {
        const prod = products.find((p) => p.slug === r.product);
        return (
          <section key={r.k} className={`rounded-2xl bg-panel p-5 ${r.active ? "" : "opacity-60"}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold">Bannière {i + 1}</h2>
              <div className="flex items-center gap-1 text-sm">
                <label className="mr-3 flex items-center gap-2"><input type="checkbox" checked={r.active} onChange={(e) => set(i, "active", e.target.checked)} className="h-5 w-5 accent-[#17ab67]" /> Visible</label>
                <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className="btn btn-ghost !min-h-9 !px-3 disabled:opacity-30" aria-label="Monter">↑</button>
                <button type="button" disabled={i === rows.length - 1} onClick={() => move(i, 1)} className="btn btn-ghost !min-h-9 !px-3 disabled:opacity-30" aria-label="Descendre">↓</button>
                <button type="button" onClick={() => { if (confirm("Supprimer cette bannière ?")) setRows((x) => x.filter((_, j) => j !== i)); }} className="btn btn-ghost !min-h-9 !px-3 hover:text-[#b3261e]">Supprimer</button>
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-[1fr_200px]">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-semibold sm:col-span-2">Produit mis en avant (facultatif)
                  <select value={r.product ?? ""} onChange={(e) => set(i, "product", e.target.value || null)} className="field mt-1 !min-h-10">
                    <option value="">Aucun : bannière libre</option>
                    {products.map((p) => <option key={p.slug} value={p.slug}>{p.label}{p.active ? "" : " (masqué)"}</option>)}
                  </select>
                  {prod && <span className="mt-1 block font-normal text-mute">Les champs laissés vides reprennent le nom, le vrai prix, la photo et le lien du produit.</span>}
                </label>
                <label className="text-xs font-semibold sm:col-span-2">Petit bandeau<input value={r.tag} onChange={(e) => set(i, "tag", e.target.value)} maxLength={50} placeholder="Ex. : Nouveauté" className="field mt-1 !min-h-10" /></label>
                <label className="text-xs font-semibold">Titre (blanc)<input value={r.title} onChange={(e) => set(i, "title", e.target.value)} maxLength={60} placeholder={prod ? "Marque du produit" : "La tech en toute"} className="field mt-1 !min-h-10" /></label>
                <label className="text-xs font-semibold">Suite du titre (en couleur)<input value={r.highlight} onChange={(e) => set(i, "highlight", e.target.value)} maxLength={60} placeholder={prod ? "Nom du produit" : "clarté."} className="field mt-1 !min-h-10" /></label>
                <label className="text-xs font-semibold sm:col-span-2">Texte<textarea value={r.text} onChange={(e) => set(i, "text", e.target.value)} maxLength={200} rows={2} placeholder={prod ? "À partir de … FCFA (prix réel du produit)" : ""} className="field mt-1 py-2" /></label>
                <label className="text-xs font-semibold">Texte du bouton<input value={r.ctaLabel} onChange={(e) => set(i, "ctaLabel", e.target.value)} maxLength={40} placeholder={prod ? "Voir le produit" : "Voir les smartphones"} className="field mt-1 !min-h-10" /></label>
                <label className="text-xs font-semibold">Lien du bouton<input value={r.ctaHref} onChange={(e) => set(i, "ctaHref", e.target.value)} maxLength={200} placeholder={prod ? "Page du produit" : "/categorie/smartphones"} className="field mt-1 !min-h-10" /></label>
              </div>
              <div>
                <p className="text-xs font-semibold">Image</p>
                <div className="mt-1 grid aspect-square place-items-center overflow-hidden rounded-xl bg-navy p-2 text-center text-xs text-white/70">
                  {r.preview || r.image
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={r.preview || r.image!} alt="" className="h-full w-full object-contain" />
                    : <span>{prod ? "Photo du produit" : r.visual === "logo" ? "Logo iT" : "Dessin de téléphones"}</span>}
                </div>
                <input name={`bannerImage-${r.k}`} type="file" accept="image/*" onChange={async (e) => { const f = await shrinkInput(e.currentTarget, 2400); set(i, "preview", f ? URL.createObjectURL(f) : undefined); }} className="mt-2 block w-full text-xs" />
                {(r.image || r.preview || prod) && (
                  <label className="mt-2 block text-xs">Affichage de l'image
                    <select value={r.layout ?? "side"} onChange={(e) => set(i, "layout", e.target.value as Row["layout"])} className="field mt-1 !min-h-9 text-sm">
                      <option value="side">À droite du texte</option>
                      <option value="full">Toute la bannière</option>
                    </select>
                  </label>
                )}
                {(r.image || r.preview) && <button type="button" onClick={() => setRows((x) => x.map((y, j) => (j === i ? { ...y, image: null, preview: undefined } : y)))} className="mt-1 text-xs text-mute underline">Retirer l&apos;image</button>}
                {!prod && !r.image && !r.preview && (
                  <label className="mt-2 block text-xs">Sans image, afficher :
                    <select value={r.visual} onChange={(e) => set(i, "visual", e.target.value as Row["visual"])} className="field mt-1 !min-h-9 text-sm">
                      <option value="phones">Dessin de téléphones</option>
                      <option value="logo">Logo iT</option>
                    </select>
                  </label>
                )}
              </div>
            </div>
          </section>
        );
      })}
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={rows.length >= 8} onClick={() => setRows((r) => [...r, blank()])} className="btn btn-ghost">+ Ajouter une bannière</button>
        <button disabled={pending} className="btn btn-dark disabled:opacity-50">{pending ? "Enregistrement…" : "Enregistrer les bannières"}</button>
      </div>
      <p className="text-xs text-mute">Lien du bouton : une page du site (ex. /categorie/ordinateurs-portables), un numéro (tel:+2250715987580) ou une adresse https://. Image : n'importe quelle photo, de n'importe quelle taille. Elle est redimensionnée automatiquement. « Toute la bannière » : l'image remplit toute la largeur et le texte s'affiche par-dessus (laissez les textes vides pour une image seule).</p>
      {state?.error && <p role="alert" className="rounded-2xl bg-[#fdecea] p-4 text-sm text-[#b3261e]">{state.error}</p>}
    </form>
  );
}
