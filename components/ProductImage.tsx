import { mainImage, type Product, type Variant } from "@/lib/catalogue";
import { ProductVisual } from "./ProductVisual";

type P = Pick<Product, "image" | "kind" | "tone" | "brand" | "name"> & { variants?: Variant[] };

export function ProductImage({ p, src, className = "" }: { p: P; src?: string | null; className?: string }) {
  const img = src !== undefined ? src : mainImage(p);
  if (img)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={img} alt={`${p.brand} ${p.name}`} loading="lazy" className={`object-contain ${className}`} />;
  return <ProductVisual kind={p.kind} tone={p.tone} className={className} />;
}
