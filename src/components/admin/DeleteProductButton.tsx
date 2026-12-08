"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DeleteProductButton({ productId }: { productId: string }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  async function removeProduct() {
    if (!window.confirm("Soft delete this product? It will be hidden from the storefront.")) return;
    setDeleting(true);
    const response = await fetch(`/api/products/${productId}`, { method: "DELETE" });
    if (response.ok) router.refresh();
    setDeleting(false);
  }
  return (
    <button type="button" onClick={removeProduct} disabled={deleting} className="text-sm font-semibold text-red-700 disabled:opacity-60">
      {deleting ? "Deleting..." : "Delete"}
    </button>
  );
}
