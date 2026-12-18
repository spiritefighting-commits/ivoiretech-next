// Réglages du site : valeurs par défaut. Les vraies valeurs sont dans data/settings.json (modifiables depuis /admin/reglages).
export type DeliveryZone = { id: string; label: string; fee: number | null };

export type Settings = {
  phoneDisplay: string;
  whatsapp: string; // format international sans « + », ex. 2250715987580
  address: string;
  hours: string;
  rccm: string;
  announcement: string;
  zones: DeliveryZone[];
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
