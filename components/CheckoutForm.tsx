"use client";
import { useState } from "react";
import Link from "next/link";
import { useCart } from "./CartProvider";
import { fcfa } from "@/lib/format";
import { whatsappLink } from "@/lib/site";
import { useSettings } from "./SettingsProvider";

// Version 1 : la commande est envoyée sur WhatsApp, paiement à la livraison ou en boutique.
// Aucun paiement en ligne n'est simulé. Le paiement Mobile Money / carte viendra avec un prestataire agréé.
export function CheckoutForm() {
  const { lines: detailed, subtotal, clear } = useCart();
  const settings = useSettings();
  const DELIVERY_ZONES = settings.zones;
  const [zone, setZone] = useState(DELIVERY_ZONES[0]?.id ?? "retrait");
  const [sent, setSent] = useState(false);
  const z = DELIVERY_ZONES.find((x) => x.id === zone) ?? { id: "retrait", label: "Retrait en boutique", fee: 0 };

  if (sent)
    return (
      <div className="mt-10 rounded-3xl bg-white shadow-[0_2px_12px_rgba(16,40,80,0.06)] p-10 text-center" role="status">
        <h2 className="text-2xl font-bold">Votre demande est prête dans WhatsApp</h2>
        <p className="mx-auto mt-3 max-w-md text-soft">Envoyez le message dans WhatsApp. Un conseiller IvoireTech vous confirmera la disponibilité, les frais de livraison et le délai. Rien n'est payé pour l'instant.</p>
        <Link href="/" className="btn btn-dark mt-6">Retour à l'accueil</Link>
      </div>
    );

  if (detailed.length === 0)
    return <p className="mt-10 rounded-3xl bg-white shadow-[0_2px_12px_rgba(16,40,80,0.06)] p-10 text-center text-soft">Votre panier est vide. <Link href="/" className="font-semibold text-orange-text">Voir les produits</Link></p>;

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const lines = detailed.map((d) => `• ${d.qty} × ${d.brand} ${d.name} (${d.label}) : ${fcfa(d.price * d.qty)}`).join("\n");
    const fee = z.fee === null ? "à confirmer" : fcfa(z.fee);
    const msg = [
      "Bonjour IvoireTech, je souhaite passer commande :",
      lines,
      `Sous-total : ${fcfa(subtotal)}`,
      `Livraison : ${z.label} (${fee})`,
      `Paiement : ${f.get("paiement")}`,
      "",
      `Nom : ${f.get("nom")}`,
      `Téléphone : ${f.get("tel")}`,
      z.id !== "retrait" ? `Adresse : ${f.get("commune")}, ${f.get("quartier")}. Repère : ${f.get("repere") || "-"}` : "Retrait en boutique",
    ].join("\n");
    window.open(whatsappLink(settings.whatsapp, msg), "_blank", "noopener,noreferrer");
    clear();
    setSent(true);
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 grid gap-8 md:grid-cols-[1fr_320px]">
      <div className="grid gap-5">
        <fieldset className="grid gap-4">
          <legend className="text-lg font-semibold">Vos coordonnées</legend>
          <label className="text-sm font-semibold">Nom et prénom<input name="nom" required autoComplete="name" className="field mt-1" /></label>
          <label className="text-sm font-semibold">Téléphone (WhatsApp)<input name="tel" required type="tel" inputMode="tel" autoComplete="tel" pattern="[0-9 +]{8,}" className="field mt-1" /></label>
        </fieldset>
        <fieldset className="grid gap-4">
          <legend className="text-lg font-semibold">Livraison</legend>
          <label className="text-sm font-semibold">Zone<select value={zone} onChange={(e) => setZone(e.target.value)} className="field mt-1">
            {DELIVERY_ZONES.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
          </select></label>
          {zone !== "retrait" && (
            <>
              <label className="text-sm font-semibold">Commune<input name="commune" required className="field mt-1" /></label>
              <label className="text-sm font-semibold">Quartier<input name="quartier" required className="field mt-1" /></label>
              <label className="text-sm font-semibold">Point de repère<input name="repere" placeholder="Ex. : près de la pharmacie…" className="field mt-1" /></label>
            </>
          )}
        </fieldset>
        <fieldset className="grid gap-2">
          <legend className="text-lg font-semibold">Paiement</legend>
          {["Paiement à la livraison", "Paiement en boutique"].map((m, i) => (
            <label key={m} className="flex min-h-12 items-center gap-3 rounded-2xl border border-line px-4">
              <input type="radio" name="paiement" value={m} defaultChecked={i === 0} className="h-5 w-5 accent-[#009e60]" /> {m}
            </label>
          ))}
          <p className="text-sm text-mute">Mobile Money et carte bancaire : bientôt disponibles.</p>
        </fieldset>
      </div>
      <aside className="h-fit rounded-3xl bg-white shadow-[0_2px_12px_rgba(16,40,80,0.06)] p-6">
        <h2 className="font-semibold">Récapitulatif</h2>
        <ul className="mt-3 space-y-2 text-sm">{detailed.map((d) => <li key={d.variantId} className="flex justify-between gap-3"><span>{d.qty} × {d.name}</span><span>{fcfa(d.price * d.qty)}</span></li>)}</ul>
        <div className="mt-4 flex justify-between border-t border-black/5 pt-4 text-sm"><span>Livraison</span><span>{z.fee === null ? "À confirmer" : fcfa(z.fee)}</span></div>
        <div className="mt-2 flex justify-between text-lg font-bold"><span>Total</span><span>{fcfa(subtotal + (z.fee ?? 0))}</span></div>
        {z.fee === null && <p className="mt-1 text-xs text-mute">+ frais de livraison confirmés par WhatsApp</p>}
        <button type="submit" className="btn btn-wa mt-6 w-full">Envoyer ma commande sur WhatsApp</button>
      </aside>
    </form>
  );
}
