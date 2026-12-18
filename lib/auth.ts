import "server-only";
import { createHash, createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "it_admin";
const MAX_AGE = 60 * 60 * 8; // 8 heures

export function passwordProblem(): string | null {
  const pw = process.env.ADMIN_PASSWORD ?? "";
  if (!pw) return "Aucun mot de passe n'est configuré. Créez le fichier .env.local avec ADMIN_PASSWORD=votre-mot-de-passe, puis relancez npm run dev.";
  if (pw.length < 12) return "Le mot de passe dans .env.local est trop court (12 caractères minimum).";
  return null;
}

function secret() {
  return createHash("sha256").update(`ivoiretech-admin:${process.env.ADMIN_PASSWORD ?? ""}`).digest();
}

function sign(value: string) {
  return createHmac("sha256", secret()).update(value).digest("hex");
}

function safeEqual(a: string, b: string) {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function checkPassword(input: string) {
  if (passwordProblem()) return false;
  return safeEqual(input, process.env.ADMIN_PASSWORD!);
}

export async function startSession() {
  const exp = String(Math.floor(Date.now() / 1000) + MAX_AGE);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  if (passwordProblem()) return false;
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return false;
  const [exp, sig] = raw.split(".");
  if (!exp || !sig || Number(exp) * 1000 < Date.now()) return false;
  return safeEqual(sig, sign(exp));
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/connexion");
}
