import Link from "next/link";
import Image from "next/image";
import { connectToDatabase } from "@/lib/mongodb";
import Product from "@/models/product";
import { formatMoney } from "@/lib/format";

export default async function CategoryPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  await connectToDatabase();
  const categoryName = slug.join(" ");
  const category = await Product.findOne({ category: new RegExp(categoryName, "i"), isActive: true }).lean();
  const query: Record<string, unknown> = { isActive: true };
  if (category) query.category = category.category;
  if (slug[1]) query.subCategory = new RegExp(slug[1], "i");
  const products = await Product.find(query).limit(48).lean();
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="text-3xl font-bold capitalize">{categoryName}</h1>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <Link key={product._id.toString()} href={`/products/${product._id}`} className="overflow-hidden rounded-xl border">
            <div className="relative h-48"><Image src={product.images?.[0] || "/image.png"} alt={product.name} fill unoptimized className="object-cover" /></div>
            <div className="p-4"><h2 className="font-semibold">{product.name}</h2><p className="mt-2 font-bold">${formatMoney(product.price)}</p></div>
          </Link>
        ))}
      </div>
    </main>
  );
}
