import Link from "next/link";
import { getAllProducts } from "@/lib/store";
import { totalStock, fromPrice } from "@/lib/catalogue";
import { fcfa } from "@/lib/format";

export default async function Dashboard() {
  const products = await getAllProducts();
  const active = products.filter((p) => p.active);
  const low = products.flatMap((p) => p.variants.filter((v) => v.stock < 5).map((v) => ({ p, v }))).sort((a, b) => a.v.stock - b.v.stock);
  const noPhoto = products.filter((p) => !p.image).length;
  const missingSpecs = products.filter((p) => p.specs.some((s) => !s.value)).length;
  const stockValue = products.reduce((n, p) => n + p.variants.reduce((m, v) => m + v.price * v.stock, 0), 0);
  const kpis = [
    { label: "Produits en ligne", value: `${active.length} / ${products.length}` },
    { label: "Articles en stock", value: String(products.reduce((n, p) => n + totalStock(p), 0)) },
    { label: "Valeur du stock (prix de vente)", value: fcfa(stockValue) },
    { label: "Variantes en stock faible", value: String(low.length) },
  ];
  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight">Tableau de bord</h1>
        <Link href="/admin/produits/nouveau" className="btn btn-orange">+ Ajouter un produit</Link>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-2xl bg-panel p-5">
            <p className="text-sm text-mute">{k.label}</p>
            <p className="mt-1 text-2xl font-bold">{k.value}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl bg-panel p-5">
          <h2 className="font-semibold">Stock faible (moins de 5)</h2>
          {low.length === 0 ? <p className="mt-3 text-sm text-mute">Rien à signaler.</p> : (
            <ul className="mt-3 divide-y divide-black/5 text-sm">
              {low.slice(0, 8).map(({ p, v }) => (
                <li key={v.id} className="flex items-center justify-between gap-3 py-2">
                  <Link href={`/admin/produits/${p.slug}`} className="hover:underline">{p.brand} {p.name} <span className="text-mute">· {[v.color, v.storage].filter(Boolean).join(" · ")}</span></Link>
                  <span className={`font-semibold ${v.stock === 0 ? "text-[#b3261e]" : "text-[#b45309]"}`}>{v.stock}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="rounded-2xl bg-panel p-5">
          <h2 className="font-semibold">À compléter</h2>
          <ul className="mt-3 space-y-2 text-sm text-soft">
            <li>{noPhoto} produit{noPhoto > 1 ? "s" : ""} sans photo</li>
            <li>{missingSpecs} produit{missingSpecs > 1 ? "s" : ""} avec des caractéristiques à confirmer</li>
            <li>Prix le plus bas du catalogue : {products.length ? fcfa(Math.min(...products.map(fromPrice))) : "-"}</li>
          </ul>
          <p className="mt-4 text-xs text-mute">Les commandes WhatsApp n'apparaissent pas encore ici. Elles arriveront avec la base de données.</p>
        </section>
      </div>
    </div>
  );
}
