"use client";
import { useActionState } from "react";
import { login } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="mt-6 grid gap-4">
      <label className="text-sm font-semibold">Mot de passe
        <input name="password" type="password" required autoComplete="current-password" autoFocus className="field mt-1" />
      </label>
      {state?.error && <p role="alert" className="text-sm text-[#b3261e]">{state.error}</p>}
      <button disabled={pending} className="btn btn-dark w-full disabled:opacity-50">{pending ? "Connexion…" : "Se connecter"}</button>
    </form>
  );
}
