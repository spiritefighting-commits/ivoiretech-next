// Types et catégories. Les produits sont dans data/products.json, modifiables depuis /admin.
// Règle : ne jamais inventer une caractéristique. Champ inconnu = null (affiché « À confirmer »).

export type Kind = "phone" | "laptop" | "tablet" | "tv" | "watch" | "buds" | "printer" | "router" | "accessory";

export type Category = { slug: string; name: string; kind: Kind; blurb: string };

export const CATEGORIES: Category[] = [
  { slug: "smartphones", name: "Smartphones", kind: "phone", blurb: "Android et iPhone, neufs et garantis." },
  { slug: "tablettes", name: "Tablettes", kind: "tablet", blurb: "Pour l'école, le travail et les films." },
  { slug: "ordinateurs-portables", name: "Ordinateurs portables", kind: "laptop", blurb: "Bureautique, études, création." },
  { slug: "ordinateurs-de-bureau", name: "Ordinateurs de bureau", kind: "laptop", blurb: "Postes fixes et tout-en-un." },
  { slug: "macbook", name: "MacBook", kind: "laptop", blurb: "MacBook Air et MacBook Pro." },
  { slug: "televiseurs", name: "Téléviseurs", kind: "tv", blurb: "Smart TV pour toute la famille." },
  { slug: "montres", name: "Montres connectées", kind: "watch", blurb: "Santé, sport et notifications." },
  { slug: "audio", name: "Audio", kind: "buds", blurb: "Écouteurs, casques et enceintes." },
  { slug: "accessoires-informatiques", name: "Accessoires informatiques", kind: "accessory", blurb: "Souris, claviers, stockage." },
  { slug: "imprimantes", name: "Imprimantes et photocopieurs", kind: "printer", blurb: "Pour la maison et le bureau." },
  { slug: "reseau", name: "Réseau", kind: "router", blurb: "Routeurs, Wi-Fi et câblage." },
  { slug: "accessoires-tech", name: "Accessoires tech", kind: "accessory", blurb: "Chargeurs, coques, batteries." },
];

export type Variant = { id: string; color: string; storage?: string; price: number; oldPrice?: number; stock: number };

export type Product = {
  slug: string;
  category: string;
  brand: string;
  name: string;
  model: string | null;
  kind: Kind;
  tone: string;
  summary: string;
  specs: { label: string; value: string | null }[];
  variants: Variant[];
  featured?: boolean;
  isNew?: boolean;
  active: boolean;
  image: string | null;
};

export const getCategory = (slug: string) => CATEGORIES.find((c) => c.slug === slug);
export const fromPrice = (p: Product) => (p.variants.length ? Math.min(...p.variants.map((v) => v.price)) : 0);
export const totalStock = (p: Product) => p.variants.reduce((n, v) => n + v.stock, 0);
