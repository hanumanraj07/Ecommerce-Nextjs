import Link from "next/link";
import { connectToDatabase } from "@/lib/mongodb";
import Product from "@/models/product";

export default async function CategoriesPage() {
  await connectToDatabase();
  const categories = await Product.distinct("category", { isActive: true });
  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="text-3xl font-bold">Categories</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((category) => (
          <Link key={category} href={`/categories/${encodeURIComponent(category.toLowerCase())}`} className="rounded-xl border p-6 text-lg font-semibold hover:border-slate-950">
            {category}
          </Link>
        ))}
      </div>
    </main>
  );
}
