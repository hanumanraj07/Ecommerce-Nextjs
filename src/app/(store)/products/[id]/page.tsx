import Image from "next/image";
import { notFound } from "next/navigation";
import { connectToDatabase } from "@/lib/mongodb";
import Product from "@/models/product";
import AddToCart from "@/components/cart/AddToCart";
import ReviewList from "@/components/reviews/ReviewList";
import { formatMoney, formatRating } from "@/lib/format";
import WishlistButton from "@/components/store/WishlistButton";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await connectToDatabase();
  const product = await Product.findOne({ _id: id, isActive: true }).lean();
  if (!product) notFound();

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <div className="grid gap-10 md:grid-cols-2">
        <div className="relative h-[480px] overflow-hidden rounded-2xl bg-slate-100">
          <Image src={product.images?.[0] || "/image.png"} alt={product.name} fill unoptimized className="object-cover" />
        </div>
        <div>
          <p className="text-sm font-semibold uppercase text-blue-700">{product.brand} · {product.category}</p>
          <h1 className="mt-2 text-4xl font-bold">{product.name}</h1>
          <p className="mt-3 text-amber-600">★ {formatRating(product.rating)} ({product.numReviews} reviews)</p>
          <p className="mt-6 leading-7 text-slate-600">{product.description}</p>
          <p className="mt-6 text-3xl font-bold">${formatMoney(product.price)}</p>
          <p className="mt-2 text-sm text-slate-500">{product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}</p>
          <AddToCart
            product={{ productId: product._id.toString(), name: product.name, price: product.price, image: product.images?.[0] || "/image.png", variant: "", quantity: 1, stock: product.stock }}
          />
          <WishlistButton productId={product._id.toString()} />
        </div>
      </div>
      <ReviewList productId={product._id.toString()} />
    </main>
  );
}