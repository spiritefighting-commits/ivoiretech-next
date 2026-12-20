import { getAllProducts } from "@/lib/store";
import { InvoiceForm } from "./InvoiceForm";

export default async function NewInvoicePage() {
  const products = await getAllProducts();
  const options = products.flatMap((p) => p.variants.map((v) => ({
    id: v.id,
    label: `${p.brand} ${p.name}${[v.color, v.storage].filter(Boolean).length ? ` – ${[v.color, v.storage].filter(Boolean).join(", ")}` : ""}`,
    price: v.price,
  })));
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="mb-6 text-3xl font-bold tracking-tight">Nouvelle facture</h1>
      <InvoiceForm options={options} today={new Date().toISOString().slice(0, 10)} />
    </div>
  );
}
