"use client";

import { useEffect, useRef } from "react";
import { useCartStore } from "@/lib/stores/cart.store";

export default function CartSync() {
  const items = useCartStore((state) => state.items);
  const setItems = useCartStore((state) => state.setItems);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSyncedSignature = useRef("");

  useEffect(() => {
    let cancelled = false;
    async function syncInitialCart() {
      const session = await fetch("/api/auth/me");
      if (!session.ok) return;
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(async () => {
        if (cancelled) return;
        const outgoingItems = useCartStore.getState().items.map((item) => ({
          productId: item.productId,
          variant: item.variant,
          quantity: item.quantity,
        }));
        const outgoingSignature = JSON.stringify(outgoingItems);
        if (outgoingSignature === lastSyncedSignature.current) return;
        lastSyncedSignature.current = outgoingSignature;
        const response = await fetch("/api/cart", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items: outgoingItems }),
        });
        if (!response.ok) return;
        const result = await response.json();
        const rows = await Promise.all(
          (result.data || []).map(async (row: { product: string; variant: string; quantity: number }) => {
            const productResponse = await fetch(`/api/products/${row.product}`);
            const productResult = await productResponse.json();
            const product = productResult.data;
            return product ? {
              productId: row.product,
              name: product.name,
              price: Number(product.price),
              image: product.images?.[0] || "/image.png",
              variant: row.variant || "",
              quantity: row.quantity,
              stock: Number(product.stock),
            } : null;
          }),
        );
        const synced = rows.filter(Boolean) as never[];
        const signature = JSON.stringify(synced);
        if (signature !== lastSyncedSignature.current) {
          lastSyncedSignature.current = signature;
          setItems(synced);
        }
      }, 150);
    }
    syncInitialCart();
    return () => {
      cancelled = true;
      if (timer.current) clearTimeout(timer.current);
    };
  }, [items, setItems]);

  return null;
}
