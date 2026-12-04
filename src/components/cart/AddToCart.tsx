"use client";

import { useState } from "react";
import { useCartStore, type CartItem } from "@/lib/stores/cart.store";

export default function AddToCart({ product }: { product: CartItem }) {
  const addItem = useCartStore((state) => state.addItem);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");

  if (product.stock < 1) {
    return <button disabled className="mt-6 rounded bg-slate-300 px-6 py-3 font-semibold">Out of stock</button>;
  }

  return (
    <div className="mt-6">
      <div className="flex items-center gap-3">
        <label htmlFor="quantity" className="font-semibold">Quantity</label>
        <input id="quantity" type="number" min="1" max={product.stock} value={quantity} onChange={(event) => setQuantity(Math.max(1, Math.min(product.stock, Number(event.target.value))))} className="w-20 rounded border px-3 py-2" />
        <button
          type="button"
          onClick={() => {
            addItem({ ...product, quantity });
            setMessage("Added to cart");
          }}
          className="rounded bg-slate-950 px-6 py-3 font-semibold text-white"
        >
          Add to cart
        </button>
      </div>
      {message && <p role="status" className="mt-3 text-sm text-green-700">{message}</p>}
    </div>
  );
}
