import Link from "next/link";

export default function ProductNotFound() {
  return (
    <main className="mx-auto max-w-xl px-6 py-16 text-center">
      <h1 className="text-3xl font-bold">Product not found</h1>
      <Link href="/products" className="mt-5 inline-block rounded bg-slate-950 px-5 py-3 font-semibold text-white">Browse products</Link>
    </main>
  );
}
