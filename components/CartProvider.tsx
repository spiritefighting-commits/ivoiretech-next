"use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

// Chaque ligne garde une copie du produit au moment de l'ajout (nom, prix).
// Le prix final est toujours reconfirmé par IvoireTech avant paiement.
export type CartLine = { slug: string; variantId: string; qty: number; brand: string; name: string; label: string; price: number };

type Cart = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  add: (line: Omit<CartLine, "qty">, qty?: number) => void;
  setQty: (variantId: string, qty: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
};

const Ctx = createContext<Cart | null>(null);
const KEY = "ivoiretech-panier-v2";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setLines(JSON.parse(raw));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch {}
  }, [lines, ready]);

  const value = useMemo<Cart>(() => ({
    lines,
    count: lines.reduce((n, l) => n + l.qty, 0),
    subtotal: lines.reduce((n, l) => n + l.price * l.qty, 0),
    add: (line, qty = 1) =>
      setLines((ls) => {
        const i = ls.findIndex((l) => l.variantId === line.variantId);
        if (i === -1) return [...ls, { ...line, qty }];
        return ls.map((l, j) => (j === i ? { ...l, ...line, qty: Math.min(l.qty + qty, 10) } : l));
      }),
    setQty: (variantId, qty) =>
      setLines((ls) => ls.map((l) => (l.variantId === variantId ? { ...l, qty: Math.max(1, Math.min(qty, 10)) } : l))),
    remove: (variantId) => setLines((ls) => ls.filter((l) => l.variantId !== variantId)),
    clear: () => setLines([]),
  }), [lines]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart doit être utilisé dans CartProvider");
  return c;
}
