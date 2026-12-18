import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAdmin, passwordProblem } from "@/lib/auth";
import { LoginForm } from "./LoginForm";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = { title: "Connexion administration", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  const problem = passwordProblem();
  return (
    <div className="grid min-h-screen place-items-center bg-pearl px-4">
      <div className="w-full max-w-sm rounded-3xl bg-panel p-8 shadow-xl shadow-black/5">
        <Logo />
        <h1 className="mt-6 text-2xl font-bold tracking-tight">Espace administration</h1>
        <p className="mt-1 text-sm text-mute">Réservé à l'équipe IvoireTech.</p>
        {problem ? <p className="mt-6 rounded-2xl bg-[#e6f0fd] p-4 text-sm text-orange-text">{problem}</p> : <LoginForm />}
      </div>
    </div>
  );
}
