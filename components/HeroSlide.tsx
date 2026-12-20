import Link from "next/link";
import { fromPrice, mainImage, type Product } from "@/lib/catalogue";
import { fcfa } from "@/lib/format";
import { whatsappLink, type Banner } from "@/lib/site";
import { ProductVisual } from "./ProductVisual";
import { LogoMark } from "./Logo";

// Une bannière du carrousel. Les champs laissés vides reprennent le produit choisi.
export function HeroSlide({ b, product, whatsapp, first }: { b: Banner; product?: Product; whatsapp: string; first: boolean }) {
  const title = b.title || (product ? product.brand : "");
  const highlight = b.highlight || (product ? product.name : "");
  const text = b.text || (product ? `À partir de ${fcfa(fromPrice(product))}` : "");
  const ctaLabel = b.ctaLabel || (product ? "Voir le produit" : "");
  const ctaHref = b.ctaHref || (product ? `/produit/${product.slug}` : "");
  const image = b.image ?? (product ? mainImage(product) : null);
  const H = first ? "h1" : "h2";
  const external = /^(https?:|tel:)/.test(ctaHref);
  const hasText = Boolean(b.tag || title || highlight || text);
  if (b.layout === "full" && image) {
    return (
      <div className="relative h-full min-h-[420px] md:min-h-[560px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt={hasText ? "" : `${title} ${highlight}`.trim() || "Bannière IvoireTech"} className="absolute inset-0 h-full w-full object-cover" />
        {hasText && <div className="absolute inset-0 bg-gradient-to-r from-[#0b1f3a]/85 via-[#0b1f3a]/50 to-transparent" />}
        <div className="relative mx-auto flex min-h-[420px] max-w-6xl flex-col justify-center px-4 pb-20 pt-16 md:min-h-[560px]">
          {b.tag && <p className="w-fit rounded-full bg-gradient-to-r from-sky to-leaf px-3 py-1 text-xs font-bold uppercase tracking-wide text-navy">{b.tag}</p>}
          {(title || highlight) && <H className="mt-4 max-w-2xl text-4xl font-extrabold tracking-tight md:text-6xl">{title} {highlight && <span className="text-brand-gradient">{highlight}</span>}</H>}
          {text && <p className="mt-4 max-w-md text-lg leading-relaxed text-[#e3ebf6]">{text}</p>}
          {ctaLabel && ctaHref && (
            <div className="mt-8">
              {external
                ? <a href={ctaHref} className="btn btn-light" {...(ctaHref.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{ctaLabel}</a>
                : <Link href={ctaHref} className="btn btn-light">{ctaLabel}</Link>}
            </div>
          )}
        </div>
        {!hasText && ctaHref && !ctaLabel && <a href={ctaHref} className="absolute inset-0" aria-label="Voir l'offre" />}
      </div>
    );
  }
  return (
    <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-20 pt-16 md:grid-cols-2 md:pb-24 md:pt-24">
      <div>
        {b.tag && <p className="inline-block rounded-full bg-gradient-to-r from-sky to-leaf px-3 py-1 text-xs font-bold uppercase tracking-wide text-navy">{b.tag}</p>}
        <H className="mt-4 text-4xl font-extrabold tracking-tight md:text-6xl">
          {title} {highlight && <span className="text-brand-gradient">{highlight}</span>}
        </H>
        {text && <p className="mt-4 max-w-md text-lg leading-relaxed text-[#c9d6ea]">{text}</p>}
        <div className="mt-8 flex flex-wrap gap-3">
          {ctaLabel && ctaHref && (external
            ? <a href={ctaHref} className="btn btn-light" {...(ctaHref.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{ctaLabel}</a>
            : <Link href={ctaHref} className="btn btn-light">{ctaLabel}</Link>)}
          <a href={whatsappLink(whatsapp, `Bonjour IvoireTech, ${product ? `je suis intéressé par : ${product.brand} ${product.name}.` : "je cherche un produit."}`)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost !border-white/40 !text-white">Demander sur WhatsApp</a>
        </div>
      </div>
      <div className="relative flex h-72 items-center justify-center md:h-96" aria-hidden="true">
        {image
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={image} alt="" className="h-full w-full object-contain" />
          : product
            ? <ProductVisual kind={product.kind} tone={product.tone} className="h-full w-full max-w-sm" />
            : b.visual === "logo"
              ? <LogoMark size={260} id={`hero-${b.id}`} />
              : <div className="flex items-end">
                  <ProductVisual kind="phone" tone="#2fa7ff" className="h-56 w-40 -rotate-6 md:h-72 md:w-52" />
                  <ProductVisual kind="phone" tone="#0b1f3a" className="-mx-16 h-64 w-44 md:h-80 md:w-56" />
                  <ProductVisual kind="phone" tone="#17ab67" className="h-56 w-40 rotate-6 md:h-72 md:w-52" />
                </div>}
      </div>
    </div>
  );
}
