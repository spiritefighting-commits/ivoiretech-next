// Copie le catalogue et les réglages actuels (dossier data/) vers Supabase.
// Usage : node --env-file=.env.local scripts/import-to-supabase.mjs
import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY doivent être dans .env.local");
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });
const products = JSON.parse(await readFile("data/products.json", "utf8"));
const settings = JSON.parse(await readFile("data/settings.json", "utf8"));

const rows = products.map((p, i) => ({ slug: p.slug, data: p, position: i }));
let r = await db.from("products").upsert(rows, { onConflict: "slug" });
if (r.error) throw r.error;
r = await db.from("settings").upsert({ id: 1, data: settings });
if (r.error) throw r.error;
console.log(`OK : ${rows.length} produits et les réglages sont dans Supabase.`);
