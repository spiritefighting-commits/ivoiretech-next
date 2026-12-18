import type { MetadataRoute } from "next";
import { CATEGORIES } from "@/lib/catalogue";
import { getPublicProducts } from "@/lib/store";
import { SITE } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const PRODUCTS = await getPublicProducts();
  return [
    { url: SITE.url },
    ...CATEGORIES.map((c) => ({ url: `${SITE.url}/categorie/${c.slug}` })),
    ...PRODUCTS.map((p) => ({ url: `${SITE.url}/produit/${p.slug}` })),
  ];
}
