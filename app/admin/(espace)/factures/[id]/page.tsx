import Link from "next/link";
import { notFound } from "next/navigation";
import { getInvoice, getSettings } from "@/lib/store";
import { STATUS_LABEL, subtotal, total } from "@/lib/invoice";
import { fcfa } from "@/lib/format";
import { LogoMark } from "@/components/Logo";
import { setInvoiceStatus } from "../../../actions";
import { PrintButton } from "./PrintButton";

const filled = (v: string) => v && !v.includes("À COMPLÉTER");

export default async function InvoicePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string }> }) {
  const [{ id }, { ok }] = await Promise.all([params, searchParams]);
  const [inv, s] = await Promise.all([getInvoice(id), getSettings()]);
  if (!inv) notFound();
  const sub = subtotal(inv);
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href="/admin/factures" className="text-sm text-mute hover:text-ink">‹ Toutes les factures</Link>
        <div className="flex flex-wrap items-center gap-2">
          <form action={setInvoiceStatus} className="flex items-center gap-2">
            <input type="hidden" name="id" value={inv.id} />
            <select name="status" defaultValue={inv.status} aria-label="Statut" className="field !min-h-10 !w-auto text-sm">
              <option value="payee">Payée</option><option value="a-payer">À payer</option><option value="annulee">Annulée</option>
            </select>
            <button className="btn btn-ghost !min-h-10 text-sm">Changer</button>
          </form>
          <PrintButton />
        </div>
      </div>
      {ok && <p role="status" className="mb-4 rounded-2xl bg-[#e7f4ee] p-4 text-sm text-green-text print:hidden">Facture {inv.number} créée. Cliquez sur « Imprimer / PDF », puis choisissez « Enregistrer au format PDF » pour l&apos;envoyer au client.</p>}

      <article className="invoice relative overflow-hidden rounded-2xl bg-white p-8 text-ink shadow-[0_2px_12px_rgba(16,40,80,0.06)] sm:p-12 print:rounded-none print:p-0 print:shadow-none">
        {inv.status === "annulee" && <p className="absolute right-6 top-6 rotate-6 rounded-lg border-2 border-[#b3261e] px-3 py-1 text-lg font-extrabold uppercase text-[#b3261e]">Annulée</p>}
        <header className="flex flex-wrap items-start justify-between gap-6">
          <div className="flex items-center gap-3">
            <LogoMark size={56} id="inv" />
            <div>
              <p className="text-xl font-extrabold tracking-tight"><span className="text-navy">IVOIRE</span><span className="text-brand-gradient">TECH</span></p>
              <p className="text-xs text-mute">Qualité · Garantie · Confiance</p>
            </div>
          </div>
          <div className="text-right text-sm">
            <p className="text-2xl font-extrabold tracking-tight">FACTURE</p>
            <p className="font-semibold">{inv.number}</p>
            <p className="text-mute">Date : {new Date(inv.date).toLocaleDateString("fr-FR")}</p>
          </div>
        </header>
        <div className="kita mt-6 h-1.5 rounded-full" aria-hidden="true" />

        <div className="mt-8 grid gap-6 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-mute">Vendeur</p>
            <p className="mt-1 font-semibold">IvoireTech</p>
            <p>{s.address}</p>
            <p>Tél. / WhatsApp : {s.phoneDisplay}</p>
            {filled(s.rccm) && <p>RCCM : {s.rccm}</p>}
          </div>
          <div className="sm:text-right">
            <p className="text-xs font-semibold uppercase tracking-wide text-mute">Client</p>
            <p className="mt-1 font-semibold">{inv.customer.name}</p>
            {inv.customer.phone && <p>{inv.customer.phone}</p>}
            {inv.customer.address && <p>{inv.customer.address}</p>}
          </div>
        </div>

        <table className="mt-8 w-full text-sm">
          <thead><tr className="border-b-2 border-navy text-left text-xs uppercase tracking-wide text-mute"><th className="py-2 font-semibold">Désignation</th><th className="py-2 text-center font-semibold">Qté</th><th className="py-2 text-right font-semibold">Prix unitaire</th><th className="py-2 text-right font-semibold">Montant</th></tr></thead>
          <tbody>
            {inv.lines.map((l, k) => (
              <tr key={k} className="border-b border-line"><td className="py-3 pr-4">{l.label}</td><td className="py-3 text-center">{l.qty}</td><td className="py-3 text-right whitespace-nowrap">{fcfa(l.unitPrice)}</td><td className="py-3 text-right font-semibold whitespace-nowrap">{fcfa(l.qty * l.unitPrice)}</td></tr>
            ))}
          </tbody>
        </table>

        <div className="ml-auto mt-6 w-full max-w-xs space-y-1 text-sm">
          {(inv.discount > 0 || inv.delivery > 0) && <p className="flex justify-between"><span className="text-mute">Sous-total</span>{fcfa(sub)}</p>}
          {inv.discount > 0 && <p className="flex justify-between"><span className="text-mute">Remise</span>− {fcfa(inv.discount)}</p>}
          {inv.delivery > 0 && <p className="flex justify-between"><span className="text-mute">Livraison</span>{fcfa(inv.delivery)}</p>}
          <p className="flex justify-between rounded-xl bg-navy px-4 py-3 text-base font-extrabold text-white"><span>Total</span>{fcfa(total(inv))}</p>
        </div>

        <div className="mt-8 grid gap-1 text-sm">
          <p><span className="text-mute">Statut :</span> <strong>{STATUS_LABEL[inv.status]}</strong>{inv.payment && <> · <span className="text-mute">Paiement :</span> {inv.payment}</>}</p>
          {inv.note && <p><span className="text-mute">Note :</span> {inv.note}</p>}
        </div>

        <footer className="mt-12 border-t border-line pt-4 text-center text-xs text-mute">
          Merci pour votre confiance. IvoireTech, {s.address}. {s.phoneDisplay}
        </footer>
      </article>
    </div>
  );
}
