"use server";
import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkPassword, endSession, requireAdmin, startSession } from "@/lib/auth";
import { CATEGORIES, type Product, type Variant } from "@/lib/catalogue";
import { addInvoice, getAllProducts, getInvoice, getSettings, saveImage, saveProducts, saveSettings, updateInvoice } from "@/lib/store";
import { invoiceNumber, PAYMENT_METHODS, type Invoice, type InvoiceStatus } from "@/lib/invoice";
import type { Banner, DeliveryZone } from "@/lib/site";

export type FormState = { error?: string; ok?: string } | undefined;

// ---------- Connexion ----------
const failures = new Map<string, { n: number; until: number }>();

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const key = "admin";
  const f = failures.get(key);
  if (f && f.until > Date.now()) return { error: "Trop d'essais. Réessayez dans une minute." };
  const pw = String(form.get("password") ?? "");
  if (!checkPassword(pw)) {
    const n = (f?.n ?? 0) + 1;
    failures.set(key, { n, until: n >= 5 ? Date.now() + 60_000 : 0 });
    await new Promise((r) => setTimeout(r, 800));
    return { error: "Mot de passe incorrect." };
  }
  failures.delete(key);
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/connexion");
}

// ---------- Produits ----------
const slugify = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);

const toInt = (v: unknown) => {
  const n = Number(String(v ?? "").replace(/\s/g, ""));
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : NaN;
};

const IMAGE_TYPES: Record<string, { ext: string; magic: (b: Buffer) => boolean }> = {
  "image/jpeg": { ext: "jpg", magic: (b) => b[0] === 0xff && b[1] === 0xd8 },
  "image/png": { ext: "png", magic: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  "image/webp": { ext: "webp", magic: (b) => b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP" },
};

async function storeImage(file: File, slug: string): Promise<string> {
  const t = IMAGE_TYPES[file.type];
  if (!t) throw new Error("Photo : ce format n'a pas pu être converti par votre navigateur. Essayez une photo JPG ou PNG.");
  if (file.size > 5 * 1024 * 1024) throw new Error("Photo : 5 Mo maximum.");
  const buf = Buffer.from(await file.arrayBuffer());
  if (!t.magic(buf)) throw new Error("Photo : le fichier n'est pas une image valide.");
  return saveImage(`${slug}-${randomBytes(4).toString("hex")}.${t.ext}`, buf, file.type);
}

export async function saveProduct(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  try {
    const original = String(form.get("originalSlug") ?? "");
    const name = String(form.get("name") ?? "").trim();
    const brand = String(form.get("brand") ?? "").trim();
    const category = String(form.get("category") ?? "");
    const cat = CATEGORIES.find((c) => c.slug === category);
    if (!name || !brand) return { error: "Le nom et la marque sont obligatoires." };
    if (!cat) return { error: "Choisissez une catégorie." };

    const specs = String(form.get("specs") ?? "")
      .split("\n").map((l) => l.trim()).filter(Boolean)
      .map((l) => {
        const i = l.indexOf(":");
        const label = (i === -1 ? l : l.slice(0, i)).trim();
        const value = i === -1 ? "" : l.slice(i + 1).trim();
        return { label, value: value || null };
      });

    let rawVariants: { k?: string; id?: string; image?: string; color?: string; storage?: string; price?: unknown; oldPrice?: unknown; stock?: unknown }[] = [];
    try { rawVariants = JSON.parse(String(form.get("variants") ?? "[]")); } catch { return { error: "Variantes illisibles." }; }

    const list = await getAllProducts();
    const existing = original ? list.find((p) => p.slug === original) : undefined;
    if (original && !existing) return { error: "Ce produit n'existe plus." };

    let slug = existing?.slug ?? slugify(`${brand} ${name}`);
    if (!slug) return { error: "Nom de produit invalide." };
    if (!existing) {
      let n = 2;
      const base = slug;
      while (list.some((p) => p.slug === slug)) slug = `${base}-${n++}`;
    }

    // Photos déjà enregistrées pour ce produit : seules celles-ci peuvent être conservées telles quelles.
    const knownImages = new Set([existing?.image, ...(existing?.variants.map((x) => x.image) ?? [])].filter(Boolean) as string[]);
    const variants: Variant[] = [];
    for (const v of rawVariants) {
      const color = String(v.color ?? "").trim();
      const price = toInt(v.price);
      const stock = toInt(v.stock);
      const old = String(v.oldPrice ?? "").trim() ? toInt(v.oldPrice) : undefined;
      if (!color) return { error: "Chaque variante doit avoir une couleur (ou « Unique »)." };
      if (Number.isNaN(price) || price <= 0) return { error: `Prix invalide pour la variante « ${color} ».` };
      if (Number.isNaN(stock)) return { error: `Stock invalide pour la variante « ${color} ».` };
      if (old !== undefined && (Number.isNaN(old) || old <= price)) return { error: `L'ancien prix de « ${color} » doit être plus élevé que le prix.` };
      let vImage = typeof v.image === "string" && knownImages.has(v.image) ? v.image : undefined;
      const vFile = v.k && /^[a-z0-9]{1,16}$/.test(v.k) ? form.get(`variantImage-${v.k}`) : null;
      if (vFile instanceof File && vFile.size > 0) vImage = await storeImage(vFile, slug);
      variants.push({
        id: v.id && /^[a-z0-9-]+$/.test(v.id) ? v.id : `${slug}-${randomBytes(3).toString("hex")}`,
        color,
        ...(String(v.storage ?? "").trim() ? { storage: String(v.storage).trim() } : {}),
        price,
        ...(old !== undefined ? { oldPrice: old } : {}),
        stock,
        ...(vImage ? { image: vImage } : {}),
      });
    }
    if (variants.length === 0) return { error: "Ajoutez au moins une variante avec un prix." };

    let image = existing?.image ?? null;
    if (form.get("removeImage") === "on") image = null;
    const file = form.get("image");
    if (file instanceof File && file.size > 0) image = await storeImage(file, slug);

    const tone = String(form.get("tone") ?? "#3a3a3c");
    const product: Product = {
      slug, category, brand, name,
      model: String(form.get("model") ?? "").trim() || null,
      kind: cat.kind,
      tone: /^#[0-9a-f]{6}$/i.test(tone) ? tone : "#3a3a3c",
      summary: String(form.get("summary") ?? "").trim(),
      specs, variants,
      featured: form.get("featured") === "on",
      isNew: form.get("isNew") === "on",
      active: form.get("active") === "on",
      image,
    };

    await saveProducts(existing ? list.map((p) => (p.slug === slug ? product : p)) : [product, ...list]);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Erreur lors de l'enregistrement." };
  }
  revalidatePath("/", "layout");
  redirect("/admin/produits?ok=enregistre");
}

export async function deleteProduct(form: FormData) {
  await requireAdmin();
  const slug = String(form.get("slug") ?? "");
  const list = await getAllProducts();
  await saveProducts(list.filter((p) => p.slug !== slug));
  revalidatePath("/", "layout");
  redirect("/admin/produits?ok=supprime");
}

export async function toggleActive(form: FormData) {
  await requireAdmin();
  const slug = String(form.get("slug") ?? "");
  const list = await getAllProducts();
  await saveProducts(list.map((p) => (p.slug === slug ? { ...p, active: !p.active } : p)));
  revalidatePath("/", "layout");
}

// ---------- Réglages ----------
export async function updateSettings(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const current = await getSettings();
  const whatsapp = String(form.get("whatsapp") ?? "").replace(/\D/g, "");
  if (!/^225\d{10}$/.test(whatsapp)) return { error: "Numéro WhatsApp : format 225 suivi des 10 chiffres, ex. 2250715987580." };
  const zones: DeliveryZone[] = current.zones.map((z) => {
    const raw = String(form.get(`zone-${z.id}`) ?? "").trim();
    const fee = raw === "" ? null : toInt(raw);
    return { ...z, fee: fee === null || Number.isNaN(fee) ? null : fee };
  });
  await saveSettings({
    ...current,
    whatsapp,
    phoneDisplay: String(form.get("phoneDisplay") ?? "").trim() || current.phoneDisplay,
    address: String(form.get("address") ?? "").trim() || current.address,
    hours: String(form.get("hours") ?? "").trim(),
    rccm: String(form.get("rccm") ?? "").trim(),
    announcement: String(form.get("announcement") ?? "").trim(),
    zones,
  });
  revalidatePath("/", "layout");
  return { ok: "Réglages enregistrés. Le site est à jour." };
}

// ---------- Bannières de l'accueil ----------
const SAFE_HREF = /^(\/(?!\/)[^\s]*|tel:\+?[0-9 ]{6,20}|https:\/\/[^\s]+)$/;
const clip = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);

export async function saveBanners(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  try {
    let raw: (Partial<Banner> & { k?: string })[] = [];
    try { raw = JSON.parse(String(form.get("banners") ?? "[]")); } catch { return { error: "Bannières illisibles." }; }
    if (!Array.isArray(raw) || raw.length > 8) return { error: "8 bannières au maximum." };
    const [current, products] = await Promise.all([getSettings(), getAllProducts()]);
    const known = new Set((current.banners ?? []).map((b) => b.image).filter(Boolean) as string[]);
    const banners: Banner[] = [];
    for (const [n, b] of raw.entries()) {
      const product = b.product && products.some((p) => p.slug === b.product) ? b.product : null;
      const ctaHref = clip(b.ctaHref, 200);
      if (ctaHref && !SAFE_HREF.test(ctaHref)) return { error: `Bannière ${n + 1} : le lien doit commencer par /, tel: ou https://` };
      let image = typeof b.image === "string" && known.has(b.image) ? b.image : null;
      const file = b.k && /^[a-z0-9]{1,16}$/.test(b.k) ? form.get(`bannerImage-${b.k}`) : null;
      if (file instanceof File && file.size > 0) image = await storeImage(file, "banniere");
      const banner: Banner = {
        id: b.id && /^[a-z0-9-]{1,40}$/.test(b.id) ? b.id : `b-${randomBytes(3).toString("hex")}`,
        active: b.active !== false,
        tag: clip(b.tag, 50), title: clip(b.title, 60), highlight: clip(b.highlight, 60), text: clip(b.text, 200),
        ctaLabel: clip(b.ctaLabel, 40), ctaHref, image, product,
        visual: b.visual === "logo" ? "logo" : "phones",
        layout: b.layout === "full" ? "full" : "side",
      };
      if (!banner.product && !banner.title && !banner.highlight && !banner.image) return { error: `Bannière ${n + 1} : ajoutez un titre, une image ou un produit.` };
      if (banner.ctaLabel && !banner.ctaHref && !banner.product) return { error: `Bannière ${n + 1} : indiquez le lien du bouton.` };
      banners.push(banner);
    }
    await saveSettings({ ...current, banners });
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Erreur lors de l'enregistrement." };
  }
  revalidatePath("/", "layout");
  redirect("/admin/bannieres?ok=1");
}

// ---------- Factures ----------
const STATUSES: InvoiceStatus[] = ["payee", "a-payer", "annulee"];

export async function createInvoice(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  let id = "";
  try {
    const name = clip(form.get("customerName"), 80);
    if (!name) return { error: "Indiquez le nom du client." };
    let raw: { label?: unknown; qty?: unknown; unitPrice?: unknown }[] = [];
    try { raw = JSON.parse(String(form.get("lines") ?? "[]")); } catch { return { error: "Lignes illisibles." }; }
    const lines: Invoice["lines"] = [];
    for (const [n, l] of raw.entries()) {
      const label = clip(l.label, 160);
      const qty = toInt(l.qty);
      const unitPrice = toInt(l.unitPrice);
      if (!label && !String(l.unitPrice ?? "").trim()) continue;
      if (!label) return { error: `Ligne ${n + 1} : indiquez la désignation.` };
      if (Number.isNaN(qty) || qty < 1 || qty > 999) return { error: `Ligne ${n + 1} : quantité invalide.` };
      if (Number.isNaN(unitPrice)) return { error: `Ligne ${n + 1} : prix invalide.` };
      lines.push({ label, qty, unitPrice });
    }
    if (lines.length === 0) return { error: "Ajoutez au moins un article." };
    const discount = String(form.get("discount") ?? "").trim() ? toInt(form.get("discount")) : 0;
    const delivery = String(form.get("delivery") ?? "").trim() ? toInt(form.get("delivery")) : 0;
    if (Number.isNaN(discount) || Number.isNaN(delivery)) return { error: "Remise ou livraison invalide." };
    const date = /^\d{4}-\d{2}-\d{2}$/.test(String(form.get("date"))) ? String(form.get("date")) : new Date().toISOString().slice(0, 10);
    const payment = String(form.get("payment") ?? "");
    const status = String(form.get("status") ?? "") as InvoiceStatus;
    const inv = await addInvoice((seq) => ({
      id: `f-${randomBytes(6).toString("hex")}`,
      seq,
      number: invoiceNumber(Number(date.slice(0, 4)), seq),
      date,
      customer: { name, phone: clip(form.get("customerPhone"), 30), address: clip(form.get("customerAddress"), 160) },
      lines, discount, delivery,
      payment: PAYMENT_METHODS.includes(payment) ? payment : "",
      status: STATUSES.includes(status) ? status : "payee",
      note: clip(form.get("note"), 300),
      createdAt: new Date().toISOString(),
    }));
    id = inv.id;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Erreur lors de l'enregistrement." };
  }
  redirect(`/admin/factures/${id}?ok=1`);
}

export async function setInvoiceStatus(form: FormData) {
  await requireAdmin();
  const inv = await getInvoice(String(form.get("id") ?? ""));
  const status = String(form.get("status") ?? "") as InvoiceStatus;
  if (!inv || !STATUSES.includes(status)) return;
  await updateInvoice({ ...inv, status });
  revalidatePath("/admin/factures", "layout");
}
