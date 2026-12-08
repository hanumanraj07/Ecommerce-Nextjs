import Image from "next/image";
import Link from "next/link";
import { connectToDatabase } from "@/lib/mongodb";
import Product from "@/models/product";
import { formatMoney } from "@/lib/format";

export const revalidate = 60;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const search = typeof params.search === "string" ? params.search : "";
  const category = typeof params.category === "string" ? params.category : "";
  const subCategory = typeof params.subCategory === "string" ? params.subCategory : "";
  const sort = typeof params.sort === "string" ? params.sort : "";
  const page = Math.max(1, Number(params.page || 1));
  await connectToDatabase();
  const limit = 12;
  const query: Record<string, unknown> = { isActive: true };
  if (search) query.$text = { $search: search };
  if (category) query.category = category;
  if (subCategory) query.subCategory = subCategory;
  const sortQuery: Record<string, 1 | -1> =
    sort === "price" ? { price: 1 } : sort === "rating" ? { rating: -1 } : sort === "newest" ? { createdAt: -1 } : { createdAt: -1 };
  const [products, total, categories] = await Promise.all([
    Product.find(query).sort(sortQuery).skip((page - 1) * limit).limit(limit).lean(),
    Product.countDocuments(query),
    Product.distinct("category", { isActive: true }),
  ]);
  const pages = Math.ceil(total / limit);

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Products</h1>
        <p className="mt-1 text-slate-500">{total} products found</p>
      </div>
      <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
        <aside className="h-fit rounded-xl border p-4">
          <form className="space-y-4" action="/products">
            <div>
              <label htmlFor="search" className="mb-1 block text-sm font-semibold">Search</label>
              <input id="search" name="search" defaultValue={search} className="w-full rounded border px-3 py-2" />
            </div>
            <div>
              <label htmlFor="category" className="mb-1 block text-sm font-semibold">Category</label>
              <select id="category" name="category" defaultValue={category} className="w-full rounded border px-3 py-2">
                <option value="">All categories</option>
                {categories.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="sort" className="mb-1 block text-sm font-semibold">Sort</label>
              <select id="sort" name="sort" defaultValue={sort} className="w-full rounded border px-3 py-2">
                <option value="newest">Newest</option>
                <option value="price">Price: low to high</option>
                <option value="rating">Highest rated</option>
              </select>
            </div>
            <button className="w-full rounded bg-slate-950 px-4 py-2 font-semibold text-white">Apply filters</button>
          </form>
        </aside>
        <section>
          {products.length === 0 ? (
            <div className="rounded-xl border p-10 text-center text-slate-500">No products match your filters.</div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <article key={product._id.toString()} className="overflow-hidden rounded-xl border">
                  <div className="relative h-52 bg-slate-100">
                    <Image src={product.images?.[0] || "/image.png"} alt={product.name} fill unoptimized className="object-cover" />
                  </div>
                  <div className="p-4">
                    <p className="text-xs uppercase text-slate-500">{product.category}</p>
                    <h2 className="mt-1 line-clamp-2 font-semibold">{product.name}</h2>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="font-bold">${formatMoney(product.price)}</span>
                      <Link href={`/products/${product._id}`} className="text-sm font-semibold text-blue-700">View details</Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
          {pages > 1 && (
            <div className="mt-8 flex justify-center gap-2">
              {Array.from({ length: pages }, (_, index) => index + 1).map((number) => (
                <Link key={number} href={`/products?page=${number}&search=${encodeURIComponent(search)}&category=${encodeURIComponent(category)}&sort=${encodeURIComponent(sort)}&subCategory=${encodeURIComponent(subCategory)}`}
                  className={`rounded border px-3 py-2 ${number === page ? "bg-slate-950 text-white" : ""}`}>{number}</Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}