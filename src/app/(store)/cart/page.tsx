"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { useCartStore } from "@/lib/stores/cart.store";
import { formatMoney } from "@/lib/format";
import { useState } from "react";

export default function CartPage() {
  const { items, removeItem, increaseQuantity, decreaseQuantity, clearCart, hasHydrated } = useCartStore();
  const [checkoutUrl, setCheckoutUrl] = useState("/login?callbackUrl=/checkout");

  useEffect(() => {
    fetch("/api/auth/me").then((response) => {
      if (response.ok) setCheckoutUrl("/checkout");
    });
  }, []);

  useEffect(() => {
    if (useCartStore.persist.hasHydrated()) useCartStore.getState().setHasHydrated(true);
  }, []);

  if (!hasHydrated) return <main className="mx-auto max-w-5xl px-6 py-12">Loading cart...</main>;
  const subtotal = items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
  const shippingFee = subtotal === 0 ? 0 : subtotal >= 100 ? 0 : 9.99;

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Shopping cart</h1>
        {items.length > 0 && <button onClick={clearCart} className="text-sm font-semibold text-red-700">Clear cart</button>}
      </div>
      {items.length === 0 ? (
        <div className="rounded-xl border p-10 text-center">
          <p className="text-slate-500">Your cart is empty.</p>
          <Link href="/products" className="mt-5 inline-block rounded bg-slate-950 px-5 py-3 font-semibold text-white">Continue shopping</Link>
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-[1fr_320px]">
          <div className="divide-y rounded-xl border">
            {items.map((item) => (
              <article key={`${item.productId}:${item.variant}`} className="flex gap-4 p-4">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded bg-slate-100">
                  <Image src={item.image || "/image.png"} alt={item.name} fill unoptimized className="object-cover" />
                </div>
                <div className="flex-1">
                  <h2 className="font-semibold">{item.name}</h2>
                  {item.variant && <p className="text-sm text-slate-500">{item.variant}</p>}
                  <p className="mt-1 font-bold">${formatMoney(item.price)}</p>
                  <div className="mt-3 flex items-center gap-2">
                    <button onClick={() => decreaseQuantity(item.productId, item.variant)} className="h-8 w-8 rounded border">-</button>
                    <span className="w-8 text-center">{item.quantity}</span>
                    <button onClick={() => increaseQuantity(item.productId, item.variant)} className="h-8 w-8 rounded border">+</button>
                    <button onClick={() => removeItem(item.productId, item.variant)} className="ml-3 text-sm text-red-700">Remove</button>
                  </div>
                </div>
                <p className="font-bold">${formatMoney(Number(item.price) * item.quantity)}</p>
              </article>
            ))}
          </div>
          <aside className="h-fit rounded-xl border p-5">
            <div className="flex justify-between text-sm"><span>Subtotal</span><span>${formatMoney(subtotal)}</span></div>
            <div className="mt-3 flex justify-between text-sm"><span>Shipping</span><span>${formatMoney(shippingFee)}</span></div>
            <div className="mt-5 flex justify-between border-t pt-5 text-lg font-bold"><span>Total</span><span>${formatMoney(subtotal + shippingFee)}</span></div>
            <a href={checkoutUrl} className="mt-6 block rounded bg-slate-950 px-5 py-3 text-center font-semibold text-white">Proceed to checkout</a>
          </aside>
        </div>
      )}
    </main>
  );
}
