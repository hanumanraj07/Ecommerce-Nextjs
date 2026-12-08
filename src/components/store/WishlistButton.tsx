"use client";

import { useWishlistStore } from "@/lib/stores/wishlist.store";

export default function WishlistButton({ productId }: { productId: string }) {
  const { add, remove, isWishlisted } = useWishlistStore();
  const wishlisted = isWishlisted(productId);
  return (
    <button
      type="button"
      onClick={() => wishlisted ? remove(productId) : add(productId)}
      className="mt-3 rounded border px-5 py-3 font-semibold"
      aria-pressed={wishlisted}
    >
      {wishlisted ? "Remove from wishlist" : "Add to wishlist"}
    </button>
  );
}
