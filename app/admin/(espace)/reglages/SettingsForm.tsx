"use client";
import { useActionState } from "react";
import { updateSettings } from "../../actions";
import type { Settings } from "@/lib/site";

export function SettingsForm({ settings }: { settings: Settings }) {
  const [state, action, pending] = useActionState(updateSettings, undefined);
  return (
    <form action={action} className="grid gap-6">
      <section className="grid gap-4 rounded-2xl bg-panel p-6 sm:grid-cols-2">
        <h2 className="font-semibold sm:col-span-2">Contact</h2>
        <label className="text-sm font-semibold">Téléphone affiché<input name="phoneDisplay" defaultValue={settings.phoneDisplay} className="field mt-1" /></label>
        <label className="text-sm font-semibold">Numéro WhatsApp (format international)<input name="whatsapp" defaultValue={settings.whatsapp} inputMode="numeric" className="field mt-1" /></label>
        <label className="text-sm font-semibold sm:col-span-2">Adresse de la boutique<input name="address" defaultValue={settings.address} className="field mt-1" /></label>
        <label className="text-sm font-semibold">Horaires<input name="hours" defaultValue={settings.hours} placeholder="Lun–Sam, 8 h–19 h" className="field mt-1" /></label>
        <label className="text-sm font-semibold">RCCM<input name="rccm" defaultValue={settings.rccm} className="field mt-1" /></label>
        <label className="text-sm font-semibold sm:col-span-2">Bandeau en haut du site<input name="announcement" defaultValue={settings.announcement} maxLength={90} className="field mt-1" /></label>
      </section>
      <section className="rounded-2xl bg-panel p-6">
        <h2 className="font-semibold">Frais de livraison (FCFA)</h2>
        <p className="mt-1 text-xs text-mute">Laissez vide pour afficher « À confirmer » au client.</p>
        <div className="mt-4 grid gap-3">
          {settings.zones.map((z) => (
            <label key={z.id} className="grid items-center gap-2 text-sm sm:grid-cols-[1fr_160px]">
              <span>{z.label}</span>
              <input name={`zone-${z.id}`} defaultValue={z.fee ?? ""} inputMode="numeric" className="field !min-h-10" aria-label={`Frais pour ${z.label}`} />
            </label>
          ))}
        </div>
      </section>
      {state?.error && <p role="alert" className="rounded-2xl bg-[#fdecea] p-4 text-sm text-[#b3261e]">{state.error}</p>}
      {state?.ok && <p role="status" className="rounded-2xl bg-[#e7f4ee] p-4 text-sm font-medium text-green-text">{state.ok}</p>}
      <button disabled={pending} className="btn btn-dark w-fit disabled:opacity-50">{pending ? "Enregistrement…" : "Enregistrer les réglages"}</button>
    </form>
  );
}
