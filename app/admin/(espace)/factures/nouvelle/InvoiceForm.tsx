"use client";
import { useActionState, useState } from "react";
import Link from "next/link";
import { createInvoice } from "../../../actions";
import { PAYMENT_METHODS } from "@/lib/invoice";
import { fcfa } from "@/lib/format";

type Line = { k: number; label: string; qty: string; unitPrice: string };
const num = (s: string) => { const n = Number(s.replace(/\s/g, "")); return Number.isFinite(n) && n > 0 ? n : 0; };

export function InvoiceForm({ options, today }: { options: { id: string; label: string; price: number }[]; today: string }) {
  const [state, action, pending] = useActionState(createInvoice, undefined);
  const [lines, setLines] = useState<Line[]>([{ k: 1, label: "", qty: "1", unitPrice: "" }]);
  const [discount, setDiscount] = useState("");
  const [delivery, setDelivery] = useState("");
  const set = (i: number, k: keyof Line, v: string) => setLines((l) => l.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const sub = lines.reduce((n, l) => n + num(l.qty) * num(l.unitPrice), 0);
  const tot = Math.max(0, sub - num(discount) + num(delivery));

  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <input type="hidden" name="lines" value={JSON.stringify(lines.map(({ k: _k, ...l }) => l))} />
      <div className="grid gap-6">
        <section className="grid gap-4 rounded-2xl bg-panel p-6 sm:grid-cols-2">
          <h2 className="font-semibold sm:col-span-2">Client</h2>
          <label className="text-sm font-semibold">Nom du client *<input name="customerName" required maxLength={80} className="field mt-1" /></label>
          <label className="text-sm font-semibold">Téléphone<input name="customerPhone" inputMode="tel" maxLength={30} placeholder="07 00 00 00 00" className="field mt-1" /></label>
          <label className="text-sm font-semibold sm:col-span-2">Adresse<input name="customerAddress" maxLength={160} placeholder="Commune, quartier" className="field mt-1" /></label>
        </section>

        <section className="rounded-2xl bg-panel p-6">
          <div className="flex items-center justify-between"><h2 className="font-semibold">Articles *</h2>
            <button type="button" onClick={() => setLines((l) => [...l, { k: Date.now(), label: "", qty: "1", unitPrice: "" }])} className="btn btn-ghost !min-h-9 !px-4 text-sm">+ Ligne</button></div>
          <p className="mt-1 text-xs text-mute">Choisissez un produit du catalogue ou écrivez une désignation libre (service, réparation…).</p>
          <div className="mt-4 grid gap-3">
            {lines.map((l, i) => (
              <div key={l.k} className="grid gap-2 rounded-xl bg-pearl p-3 sm:grid-cols-[2fr_.6fr_1fr_auto] sm:items-end">
                <div className="grid gap-1">
                  <select aria-label="Produit du catalogue" value="" onChange={(e) => { const o = options.find((x) => x.id === e.target.value); if (o) setLines((x) => x.map((y, j) => (j === i ? { ...y, label: o.label, unitPrice: String(o.price) } : y))); }} className="field !min-h-9 text-sm">
                    <option value="">Choisir dans le catalogue…</option>
                    {options.map((o) => <option key={o.id} value={o.id}>{o.label} · {fcfa(o.price)}</option>)}
                  </select>
                  <input value={l.label} onChange={(e) => set(i, "label", e.target.value)} maxLength={160} placeholder="Désignation" aria-label="Désignation" className="field !min-h-10" />
                </div>
                <label className="text-xs font-semibold">Qté<input value={l.qty} onChange={(e) => set(i, "qty", e.target.value)} inputMode="numeric" className="field mt-1 !min-h-10" /></label>
                <label className="text-xs font-semibold">Prix unitaire<input value={l.unitPrice} onChange={(e) => set(i, "unitPrice", e.target.value)} inputMode="numeric" placeholder="0" className="field mt-1 !min-h-10" /></label>
                <button type="button" disabled={lines.length === 1} onClick={() => setLines((x) => x.filter((_, j) => j !== i))} className="min-h-10 px-2 text-sm text-mute hover:text-[#b3261e] disabled:opacity-30" aria-label="Retirer la ligne">✕</button>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-4 rounded-2xl bg-panel p-6 sm:grid-cols-2">
          <h2 className="font-semibold sm:col-span-2">Note (facultatif)</h2>
          <textarea name="note" maxLength={300} rows={2} placeholder="Ex. : garantie 12 mois, numéro de série…" className="field py-3 sm:col-span-2" />
        </section>
      </div>

      <aside className="grid h-fit gap-6">
        <section className="grid gap-3 rounded-2xl bg-panel p-6">
          <label className="text-sm font-semibold">Date<input type="date" name="date" defaultValue={today} className="field mt-1" /></label>
          <label className="text-sm font-semibold">Paiement
            <select name="payment" className="field mt-1"><option value="">Non précisé</option>{PAYMENT_METHODS.map((m) => <option key={m}>{m}</option>)}</select>
          </label>
          <label className="text-sm font-semibold">Statut
            <select name="status" defaultValue="payee" className="field mt-1"><option value="payee">Payée</option><option value="a-payer">À payer</option></select>
          </label>
          <label className="text-sm font-semibold">Remise (FCFA)<input name="discount" value={discount} onChange={(e) => setDiscount(e.target.value)} inputMode="numeric" placeholder="0" className="field mt-1" /></label>
          <label className="text-sm font-semibold">Livraison (FCFA)<input name="delivery" value={delivery} onChange={(e) => setDelivery(e.target.value)} inputMode="numeric" placeholder="0" className="field mt-1" /></label>
          <div className="mt-2 border-t border-line pt-3 text-sm">
            <p className="flex justify-between"><span className="text-mute">Sous-total</span>{fcfa(sub)}</p>
            <p className="mt-1 flex justify-between text-lg font-extrabold"><span>Total</span>{fcfa(tot)}</p>
          </div>
        </section>
        {state?.error && <p role="alert" className="rounded-2xl bg-[#fdecea] p-4 text-sm text-[#b3261e]">{state.error}</p>}
        <div className="grid gap-2">
          <button disabled={pending} className="btn btn-dark w-full disabled:opacity-50">{pending ? "Création…" : "Créer la facture"}</button>
          <Link href="/admin/factures" className="btn btn-ghost w-full">Annuler</Link>
        </div>
      </aside>
    </form>
  );
}
