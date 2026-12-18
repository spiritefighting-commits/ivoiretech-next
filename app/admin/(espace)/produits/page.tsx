import Link from "next/link";
import { getAllProducts } from "@/lib/store";
import { getCategory, totalStock, fromPrice } from "@/lib/catalogue";
import { fcfa } from "@/lib/format";
import { toggleActive } from "../../actions";
import { ProductImage } from "@/components/ProductImage";
import { DeleteButton } from "./DeleteButton";

const MESSAGES: Record<string, string> = { enregistre: "Produit enregistré. Le site est à jour.", supprime: "Produit supprimé." };

export default async function ProductsAdmin({ searchParams }: { searchParams: Promise<{ ok?: string; q?: string }> }) {
  const { ok, q } = await searchParams;
  const all = await getAllProducts();
  const query = (q ?? "").toLowerCase().trim();
  const products = query ? all.filter((p) => `${p.brand} ${p.name} ${p.model ?? ""}`.toLowerCase().includes(query)) : all;
  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight">Produits <span className="text-lg font-normal text-mute">({all.length})</span></h1>
        <Link href="/admin/produits/nouveau" className="btn btn-orange">+ Ajouter un produit</Link>
      </div>
      {ok && MESSAGES[ok] && <p role="status" className="mt-4 rounded-2xl bg-[#e7f4ee] p-4 text-sm font-medium text-green-text">{MESSAGES[ok]}</p>}
      <form className="mt-6"><input name="q" defaultValue={q} placeholder="Rechercher un produit, une marque…" className="field max-w-md" aria-label="Rechercher" /></form>
      <div className="mt-4 overflow-x-auto rounded-2xl bg-panel">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="text-left text-xs text-mute">
            <tr className="border-b border-black/5"><th className="p-4 font-semibold">Produit</th><th className="p-4 font-semibold">Catégorie</th><th className="p-4 text-right font-semibold">Prix</th><th className="p-4 text-right font-semibold">Stock</th><th className="p-4 font-semibold">Statut</th><th className="p-4" /></tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const stock = totalStock(p);
              return (
                <tr key={p.slug} className="border-b border-black/5 last:border-0">
                  <td className="p-4">
                    <Link href={`/admin/produits/${p.slug}`} className="flex items-center gap-3">
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-pearl p-1"><ProductImage p={p} className="h-10 w-10" /></span>
                      <span><span className="block font-semibold hover:underline">{p.brand} {p.name}</span><span className="text-xs text-mute">{p.variants.length} variante{p.variants.length > 1 ? "s" : ""}{p.image ? "" : " · sans photo"}</span></span>
                    </Link>
                  </td>
                  <td className="p-4 text-soft">{getCategory(p.category)?.name ?? p.category}</td>
                  <td className="p-4 text-right">{fcfa(fromPrice(p))}</td>
                  <td className={`p-4 text-right font-semibold ${stock === 0 ? "text-[#b3261e]" : stock < 5 ? "text-[#b45309]" : ""}`}>{stock}</td>
                  <td className="p-4">
                    <form action={toggleActive}>
                      <input type="hidden" name="slug" value={p.slug} />
                      <button className={`rounded-full px-3 py-1 text-xs font-semibold ${p.active ? "bg-[#e7f4ee] text-green-text" : "bg-pearl text-mute"}`} title="Cliquer pour changer">
                        {p.active ? "En ligne" : "Masqué"}
                      </button>
                    </form>
                  </td>
                  <td className="p-4 text-right whitespace-nowrap">
                    <Link href={`/admin/produits/${p.slug}`} className="mr-3 font-medium text-orange-text">Modifier</Link>
                    <DeleteButton slug={p.slug} name={`${p.brand} ${p.name}`} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {products.length === 0 && <p className="p-8 text-center text-mute">Aucun produit.</p>}
      </div>
    </div>
  );
}
