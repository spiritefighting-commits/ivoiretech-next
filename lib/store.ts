import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Product } from "./catalogue";
import type { Invoice } from "./invoice";
import { DEFAULT_SETTINGS, type Settings } from "./site";

// Deux modes de stockage, choisis automatiquement :
// - En ligne (Vercel) : base Supabase, si SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont définies.
// - Sur votre PC : fichiers data/products.json, data/settings.json et photos dans public/produits/.
// La clé SUPABASE_SERVICE_ROLE_KEY reste côté serveur : elle n'est jamais envoyée au navigateur.

const BUCKET = "produits";
let client: SupabaseClient | null | undefined;

function db(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  client = url && key ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
  return client;
}

export const storageMode = () => (db() ? "supabase" : "fichiers");

// ---------- Mode fichiers ----------
const DATA = path.join(process.cwd(), "data");
const PRODUCTS_FILE = path.join(DATA, "products.json");
const SETTINGS_FILE = path.join(DATA, "settings.json");
const INVOICES_FILE = path.join(DATA, "invoices.json");

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await fs.readFile(file, "utf8")) as T;
  } catch {
    return fallback;
  }
}

async function writeJson(file: string, data: unknown) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(tmp, file);
}

// ---------- Produits ----------
export async function getAllProducts(): Promise<Product[]> {
  const s = db();
  if (!s) return readJson<Product[]>(PRODUCTS_FILE, []);
  const { data, error } = await s.from("products").select("data, position").order("position", { ascending: true });
  if (error) throw new Error(`Supabase (produits) : ${error.message}`);
  return (data ?? []).map((r) => r.data as Product);
}

export async function getPublicProducts(): Promise<Product[]> {
  return (await getAllProducts()).filter((p) => p.active);
}

export async function getProduct(slug: string, includeHidden = false) {
  const p = (await getAllProducts()).find((x) => x.slug === slug);
  return p && (includeHidden || p.active) ? p : undefined;
}

export async function saveProducts(list: Product[]) {
  const s = db();
  if (!s) return writeJson(PRODUCTS_FILE, list);
  const rows = list.map((p, i) => ({ slug: p.slug, data: p, position: i, updated_at: new Date().toISOString() }));
  if (rows.length) {
    const { error } = await s.from("products").upsert(rows, { onConflict: "slug" });
    if (error) throw new Error(`Supabase (enregistrement) : ${error.message}`);
  }
  const keep = new Set(list.map((p) => p.slug));
  const { data: existing, error: e2 } = await s.from("products").select("slug");
  if (e2) throw new Error(`Supabase (lecture) : ${e2.message}`);
  const gone = (existing ?? []).map((r) => r.slug as string).filter((slug) => !keep.has(slug));
  if (gone.length) {
    const { error } = await s.from("products").delete().in("slug", gone);
    if (error) throw new Error(`Supabase (suppression) : ${error.message}`);
  }
}

// ---------- Réglages ----------
export async function getSettings(): Promise<Settings> {
  const s = db();
  if (!s) return { ...DEFAULT_SETTINGS, ...(await readJson<Partial<Settings>>(SETTINGS_FILE, {})) };
  const { data, error } = await s.from("settings").select("data").eq("id", 1).maybeSingle();
  if (error) throw new Error(`Supabase (réglages) : ${error.message}`);
  return { ...DEFAULT_SETTINGS, ...((data?.data as Partial<Settings>) ?? {}) };
}

export async function saveSettings(v: Settings) {
  const s = db();
  if (!s) return writeJson(SETTINGS_FILE, v);
  const { error } = await s.from("settings").upsert({ id: 1, data: v, updated_at: new Date().toISOString() });
  if (error) throw new Error(`Supabase (réglages) : ${error.message}`);
}

// ---------- Photos ----------
export async function saveImage(name: string, buf: Buffer, contentType: string): Promise<string> {
  const s = db();
  if (!s) {
    const dir = path.join(process.cwd(), "public", "produits");
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, name), buf);
    return `/produits/${name}`;
  }
  const { error } = await s.storage.from(BUCKET).upload(name, buf, { contentType, upsert: false, cacheControl: "31536000" });
  if (error) throw new Error(`Supabase (photo) : ${error.message}`);
  return s.storage.from(BUCKET).getPublicUrl(name).data.publicUrl;
}

// ---------- Factures (privées : jamais envoyées au site public) ----------
const MISSING_TABLE = "La table des factures n'existe pas encore dans Supabase. Exécutez une fois le fichier supabase/factures.sql (SQL Editor > New query > Run).";

export async function getInvoices(): Promise<Invoice[]> {
  const s = db();
  if (!s) return (await readJson<Invoice[]>(INVOICES_FILE, [])).sort((a, b) => b.seq - a.seq);
  const { data, error } = await s.from("invoices").select("data").order("seq", { ascending: false });
  if (error) throw new Error(/does not exist|schema cache/i.test(error.message) ? MISSING_TABLE : `Supabase (factures) : ${error.message}`);
  return (data ?? []).map((r) => r.data as Invoice);
}

export async function getInvoice(id: string) {
  return (await getInvoices()).find((i) => i.id === id);
}

// Ajoute une facture avec le numéro suivant. Réessaie si deux factures sont créées au même moment.
export async function addInvoice(make: (seq: number) => Invoice): Promise<Invoice> {
  const s = db();
  for (let attempt = 0; attempt < 5; attempt++) {
    const list = await getInvoices();
    const inv = make((list[0]?.seq ?? 0) + 1);
    if (!s) {
      await writeJson(INVOICES_FILE, [inv, ...list]);
      return inv;
    }
    const { error } = await s.from("invoices").insert({ id: inv.id, seq: inv.seq, data: inv });
    if (!error) return inv;
    if (!/duplicate|unique/i.test(error.message)) throw new Error(`Supabase (facture) : ${error.message}`);
  }
  throw new Error("Impossible d'attribuer un numéro de facture. Réessayez.");
}

export async function updateInvoice(inv: Invoice) {
  const s = db();
  if (!s) {
    const list = await getInvoices();
    return writeJson(INVOICES_FILE, list.map((i) => (i.id === inv.id ? inv : i)));
  }
  const { error } = await s.from("invoices").update({ data: inv }).eq("id", inv.id);
  if (error) throw new Error(`Supabase (facture) : ${error.message}`);
}
