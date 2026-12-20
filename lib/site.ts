// Réglages du site : valeurs par défaut. Les vraies valeurs sont dans data/settings.json (modifiables depuis /admin/reglages).
export type DeliveryZone = { id: string; label: string; fee: number | null };

// Bannière de l'accueil (carrousel). Si « product » est choisi, les champs vides sont remplis
// avec le produit (nom, prix réel, photo, lien).
export type Banner = {
  id: string;
  active: boolean;
  tag: string;
  title: string;
  highlight: string;
  text: string;
  ctaLabel: string;
  ctaHref: string;
  image: string | null;
  product: string | null;
  visual: "phones" | "logo";
  layout?: "side" | "full"; // image à droite du texte, ou image sur toute la bannière
};

export type Settings = {
  phoneDisplay: string;
  whatsapp: string; // format international sans « + », ex. 2250715987580
  address: string;
  hours: string;
  rccm: string;
  announcement: string;
  zones: DeliveryZone[];
  banners?: Banner[];
};

export const SITE = {
  name: "IvoireTech",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://ivoiretech.ci",
} as const;

export const DEFAULT_SETTINGS: Settings = {
  phoneDisplay: "07 15 98 75 80",
  whatsapp: "2250715987580",
  address: "Gare de Bassam, centre commercial, Treichville, Abidjan",
  hours: "[HORAIRES À COMPLÉTER]",
  rccm: "[RCCM À COMPLÉTER]",
  announcement: "Boutique à Treichville · Livraison à Abidjan",
  zones: [
    { id: "retrait", label: "Retrait en boutique (Treichville)", fee: 0 },
    { id: "abidjan-sud", label: "Abidjan Sud (Treichville, Marcory, Koumassi, Port-Bouët)", fee: null },
    { id: "abidjan-nord", label: "Abidjan Nord (Plateau, Adjamé, Cocody, Abobo, Yopougon)", fee: null },
    { id: "peripherie", label: "Périphérie (Bingerville, Anyama, Songon, Grand-Bassam)", fee: null },
    { id: "interieur", label: "Intérieur du pays (expédition)", fee: null },
  ],
};

export function whatsappLink(number: string, message: string) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function telIntl(number: string) {
  return `+${number}`;
}

// Bannières proposées tant que l'administrateur n'a rien enregistré.
export function defaultBanners(s: Settings, topProduct: string | null): Banner[] {
  const b = (x: Partial<Banner> & { id: string }): Banner => ({
    active: true, tag: "", title: "", highlight: "", text: "", ctaLabel: "", ctaHref: "", image: null, product: null, visual: "phones", ...x,
  });
  return [
    b({ id: "bienvenue", tag: "Qualité · Garantie · Confiance", title: "La tech en toute", highlight: "clarté.",
      text: "Smartphones, ordinateurs et accessoires neufs, garantis, au juste prix. En boutique à Treichville ou livrés chez vous.",
      ctaLabel: "Voir les smartphones", ctaHref: "/categorie/smartphones" }),
    ...(topProduct ? [b({ id: "a-la-une", tag: "À la une chez IvoireTech", product: topProduct })] : []),
    b({ id: "boutique", tag: "Notre boutique", title: "Venez nous voir à", highlight: "Treichville.",
      text: `${s.address}. Retrait gratuit en boutique, livraison partout à Abidjan.`,
      ctaLabel: `Appeler le ${s.phoneDisplay}`, ctaHref: `tel:+${s.whatsapp}`, visual: "logo" }),
  ];
}
