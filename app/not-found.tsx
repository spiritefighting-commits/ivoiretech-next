import Link from "next/link";
export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-4xl font-bold tracking-tight">Page introuvable</h1>
      <p className="mt-3 text-soft">Ce produit ou cette page n'existe pas ou plus.</p>
      <Link href="/" className="btn btn-dark mt-8">Retour à l'accueil</Link>
    </div>
  );
}
