import Link from "next/link";
import { Logo } from "./Logo";
import { CATEGORIES } from "@/lib/catalogue";
import { whatsappLink, telIntl, type Settings } from "@/lib/site";

export function Footer({ settings }: { settings: Settings }) {
  return (
    <footer className="mt-24 bg-pearl text-sm text-soft">
      <div className="kita h-2" aria-hidden="true" />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-3 leading-relaxed">{settings.address}</p>
          <p className="mt-2"><a className="font-semibold text-ink" href={`tel:${telIntl(settings.whatsapp)}`}>{settings.phoneDisplay}</a></p>
          <p className="mt-1"><a className="font-semibold text-green-text" href={whatsappLink(settings.whatsapp, "Bonjour IvoireTech !")} target="_blank" rel="noopener noreferrer">Écrire sur WhatsApp</a></p>
        </div>
        <div>
          <h2 className="font-semibold text-ink">Catégories</h2>
          <ul className="mt-3 space-y-2">{CATEGORIES.slice(0, 6).map((c) => <li key={c.slug}><Link href={`/categorie/${c.slug}`} className="hover:text-ink">{c.name}</Link></li>)}</ul>
        </div>
        <div>
          <h2 className="font-semibold text-ink">Plus</h2>
          <ul className="mt-3 space-y-2">{CATEGORIES.slice(6).map((c) => <li key={c.slug}><Link href={`/categorie/${c.slug}`} className="hover:text-ink">{c.name}</Link></li>)}</ul>
        </div>
        <div>
          <h2 className="font-semibold text-ink">Paiement</h2>
          <p className="mt-3 leading-relaxed">Paiement à la livraison ou en boutique. Mobile Money et carte bancaire arrivent bientôt.</p>
          <div className="mt-3 flex flex-wrap gap-2">{["Espèces", "Orange Money", "MTN MoMo", "Wave", "Moov Money"].map((m) => <span key={m} className="rounded-full bg-panel px-3 py-1 text-xs font-medium text-soft">{m}</span>)}</div>
        </div>
      </div>
      <div className="border-t border-black/5">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-4 py-5 text-xs text-mute">
          <p>© {new Date().getFullYear()} IvoireTech · {settings.rccm}</p>
          <p>Prix en FCFA TTC. Photos et produits d'exemple pendant la construction du site.</p>
        </div>
      </div>
    </footer>
  );
}
