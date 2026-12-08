import Link from "next/link";
import Image from "next/image";
import { connectToDatabase } from "@/lib/mongodb";
import Product from "@/models/product";
import { formatMoney, formatRating } from "@/lib/format";
import DeleteProductButton from "@/components/admin/DeleteProductButton";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  await connectToDatabase();
  const products = await Product.find().sort({ createdAt: -1 }).limit(100).lean();
  return (
    <main className="p-8">
      <div className="flex items-center justify-between"><h1 className="text-3xl font-bold">Products</h1><Link href="/admin/products/new" className="rounded bg-slate-950 px-4 py-2 font-semibold text-white">Add product</Link></div>
      <div className="mt-6 overflow-x-auto rounded-xl bg-white">
        <table className="w-full text-left text-sm"><thead><tr className="border-b"><th className="p-4">Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Rating</th><th>Status</th></tr></thead>
          <tbody>{products.map((product) => <tr key={product._id.toString()} className="border-b"><td className="flex items-center gap-3 p-4"><div className="relative h-12 w-12 overflow-hidden rounded"><Image src={product.images?.[0] || "/image.png"} alt="" fill unoptimized /></div><Link href={`/admin/products/${product._id}/edit`} className="font-semibold text-blue-700">{product.name}</Link></td><td>{product.category}</td><td>${formatMoney(product.price)}</td><td>{product.stock}</td><td>{formatRating(product.rating)}</td><td><div className="flex items-center gap-3"><span>{product.isActive ? "Active" : "Inactive"}</span><DeleteProductButton productId={product._id.toString()} /></div></td></tr>)}</tbody>
        </table>
      </div>
    </main>
  );
}
