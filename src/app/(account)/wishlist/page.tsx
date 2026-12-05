"use client";

import Link from "next/link";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

export default function WishlistPage() {
  const { productIds, remove } = useWishlistStore();
  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="text-3xl font-bold">Wishlist</h1>
      {productIds.length === 0 ? (
        <p className="mt-6 text-slate-500">No saved products yet.</p>
      ) : (
        <div className="mt-6 grid gap-4">
          {productIds.map((id) => (
            <article key={id} className="flex items-center justify-between rounded-xl border p-4">
              <Link href={`/products/${id}`} className="font-semibold">View product</Link>
              <button onClick={() => remove(id)} className="text-sm font-semibold text-red-700">Remove</button>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
