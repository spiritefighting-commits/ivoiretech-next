import { ProductForm } from "../ProductForm";

export default function NewProduct() {
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="mb-6 text-3xl font-bold tracking-tight">Ajouter un produit</h1>
      <ProductForm />
    </div>
  );
}
