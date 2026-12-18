"use client";
import Link from "next/link";
import { useCart } from "./CartProvider";
import { fcfa } from "@/lib/format";

export function CartView() {
  const { lines, setQty, remove, subtotal } = useCart();
  if (lines.length === 0)
    return (
      <div className="mt-10 rounded-3xl bg-white shadow-[0_2px_12px_rgba(16,40,80,0.06)] p-10 text-center">
        <p className="text-lg text-soft">Votre panier est vide.</p>
        <Link href="/" className="btn btn-dark mt-6">Continuer mes achats</Link>
      </div>
    );
  return (
    <div className="mt-8 grid gap-8 md:grid-cols-[1fr_320px]">
      <ul className="divide-y divide-black/5">
        {lines.map((d) => (
          <li key={d.variantId} className="flex flex-wrap items-center gap-4 py-5">
            <div className="min-w-0 flex-1">
              <Link href={`/produit/${d.slug}`} className="font-semibold hover:underline">{d.brand} {d.name}</Link>
              <p className="text-sm text-mute">{d.label}</p>
              <button onClick={() => remove(d.variantId)} className="mt-1 min-h-10 text-sm text-orange-text">Retirer</button>
            </div>
            <div className="flex items-center rounded-full border border-line" role="group" aria-label={`Quantité de ${d.name}`}>
              <button onClick={() => setQty(d.variantId, d.qty - 1)} className="h-11 w-11 text-lg" aria-label="Diminuer">−</button>
              <span className="w-6 text-center font-semibold" aria-live="polite">{d.qty}</span>
              <button onClick={() => setQty(d.variantId, d.qty + 1)} className="h-11 w-11 text-lg" aria-label="Augmenter">+</button>
            </div>
            <p className="w-32 text-right font-semibold">{fcfa(d.price * d.qty)}</p>
          </li>
        ))}
      </ul>
      <aside className="h-fit rounded-3xl bg-white shadow-[0_2px_12px_rgba(16,40,80,0.06)] p-6">
        <div className="flex justify-between"><span className="text-soft">Sous-total</span><span className="font-semibold">{fcfa(subtotal)}</span></div>
        <div className="mt-2 flex justify-between text-sm"><span className="text-soft">Livraison</span><span className="text-mute">calculée à l'étape suivante</span></div>
        <Link href="/commande" className="btn btn-orange mt-6 w-full">Passer la commande</Link>
      </aside>
    </div>
  );
}
