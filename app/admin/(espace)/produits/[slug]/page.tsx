import { notFound } from "next/navigation";
import { getProduct } from "@/lib/store";
import { ProductForm } from "../ProductForm";

export default async function EditProduct({ params }: { params: Promise<{ slug: string }> }) {
  const product = await getProduct((await params).slug, true);
  if (!product) notFound();
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="mb-6 text-3xl font-bold tracking-tight">{product.brand} {product.name}</h1>
      <ProductForm product={product} />
    </div>
  );
}
