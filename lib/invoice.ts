// Factures IvoireTech. Montants en FCFA, sans TVA (aucune taxe n'est ajoutée automatiquement).
export type InvoiceLine = { label: string; qty: number; unitPrice: number };
export type InvoiceStatus = "payee" | "a-payer" | "annulee";

export type Invoice = {
  id: string; // identifiant technique
  number: string; // ex. IT-2026-0001
  seq: number;
  date: string; // AAAA-MM-JJ
  customer: { name: string; phone: string; address: string };
  lines: InvoiceLine[];
  discount: number;
  delivery: number;
  payment: string;
  status: InvoiceStatus;
  note: string;
  createdAt: string;
};

export const STATUS_LABEL: Record<InvoiceStatus, string> = { payee: "Payée", "a-payer": "À payer", annulee: "Annulée" };
export const PAYMENT_METHODS = ["Espèces", "Orange Money", "MTN MoMo", "Moov Money", "Wave", "Virement", "Carte bancaire"];

export const subtotal = (i: Pick<Invoice, "lines">) => i.lines.reduce((n, l) => n + l.qty * l.unitPrice, 0);
export const total = (i: Pick<Invoice, "lines" | "discount" | "delivery">) => Math.max(0, subtotal(i) - i.discount + i.delivery);
export const invoiceNumber = (year: number, seq: number) => `IT-${year}-${String(seq).padStart(4, "0")}`;
