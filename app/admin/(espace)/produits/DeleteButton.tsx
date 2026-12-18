"use client";
import { useState } from "react";
import { deleteProduct } from "../../actions";

export function DeleteButton({ slug, name }: { slug: string; name: string }) {
  const [confirm, setConfirm] = useState(false);
  if (!confirm) return <button onClick={() => setConfirm(true)} className="font-medium text-mute hover:text-[#b3261e]">Supprimer</button>;
  return (
    <form action={deleteProduct} className="inline-flex items-center gap-2">
      <input type="hidden" name="slug" value={slug} />
      <span className="text-xs text-soft">Supprimer {name} ?</span>
      <button className="rounded-full bg-[#b3261e] px-3 py-1 text-xs font-semibold text-white">Oui</button>
      <button type="button" onClick={() => setConfirm(false)} className="text-xs text-mute">Non</button>
    </form>
  );
}
