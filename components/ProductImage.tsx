import type { Product } from "@/lib/catalogue";
import { ProductVisual } from "./ProductVisual";

export function ProductImage({ p, className = "" }: { p: Pick<Product, "image" | "kind" | "tone" | "brand" | "name">; className?: string }) {
  if (p.image)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={p.image} alt={`${p.brand} ${p.name}`} loading="lazy" className={`object-contain ${className}`} />;
  return <ProductVisual kind={p.kind} tone={p.tone} className={className} />;
}
