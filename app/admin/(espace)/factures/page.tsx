import Link from "next/link";
import { getInvoices } from "@/lib/store";
import { STATUS_LABEL, total } from "@/lib/invoice";
import { fcfa } from "@/lib/format";

const BADGE = { payee: "bg-[#e7f4ee] text-green-text", "a-payer": "bg-[#fff4e5] text-[#b45309]", annulee: "bg-pearl text-mute line-through" };

export default async function InvoicesPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  let all: Awaited<ReturnType<typeof getInvoices>> = [];
  let problem = "";
  try { all = await getInvoices(); } catch (e) { problem = e instanceof Error ? e.message : String(e); }
  const query = (q ?? "").toLowerCase().trim();
  const list = query ? all.filter((i) => `${i.number} ${i.customer.name} ${i.customer.phone}`.toLowerCase().includes(query)) : all;
  const month = new Date().toISOString().slice(0, 7);
  const monthTotal = all.filter((i) => i.status === "payee" && i.date.startsWith(month)).reduce((n, i) => n + total(i), 0);
  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight">Factures <span className="text-lg font-normal text-mute">({all.length})</span></h1>
        <Link href="/admin/factures/nouvelle" className="btn btn-orange">+ Nouvelle facture</Link>
      </div>
      {problem && <p role="alert" className="mt-4 rounded-2xl bg-[#fdecea] p-4 text-sm text-[#b3261e]">{problem}</p>}
      {!problem && <p className="mt-2 text-sm text-mute">Factures payées ce mois-ci : <strong className="text-ink">{fcfa(monthTotal)}</strong></p>}
      <form className="mt-6"><input name="q" defaultValue={q} placeholder="Rechercher un numéro, un client, un téléphone…" className="field max-w-md" aria-label="Rechercher" /></form>
      <div className="mt-4 overflow-x-auto rounded-2xl bg-panel">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="text-left text-xs text-mute">
            <tr className="border-b border-black/5"><th className="p-4 font-semibold">Numéro</th><th className="p-4 font-semibold">Date</th><th className="p-4 font-semibold">Client</th><th className="p-4 text-right font-semibold">Total</th><th className="p-4 font-semibold">Statut</th><th className="p-4" /></tr>
          </thead>
          <tbody>
            {list.map((i) => (
              <tr key={i.id} className="border-b border-black/5 last:border-0">
                <td className="p-4 font-semibold">{i.number}</td>
                <td className="p-4">{new Date(i.date).toLocaleDateString("fr-FR")}</td>
                <td className="p-4">{i.customer.name}<span className="block text-xs text-mute">{i.customer.phone}</span></td>
                <td className="p-4 text-right font-semibold">{fcfa(total(i))}</td>
                <td className="p-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${BADGE[i.status]}`}>{STATUS_LABEL[i.status]}</span></td>
                <td className="p-4 text-right"><Link href={`/admin/factures/${i.id}`} className="font-medium text-orange-text">Ouvrir</Link></td>
              </tr>
            ))}
            {list.length === 0 && !problem && <tr><td colSpan={6} className="p-8 text-center text-mute">{query ? "Aucune facture trouvée." : "Aucune facture pour l'instant."}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
