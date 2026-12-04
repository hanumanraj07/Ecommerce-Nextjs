"use client";

import { useEffect } from "react";
import { useCartStore } from "@/lib/stores/cart.store";

export default function CartBadge() {
  const items = useCartStore((state) => state.items);
  const hasHydrated = useCartStore((state) => state.hasHydrated);
  const setHasHydrated = useCartStore((state) => state.setHasHydrated);

  useEffect(() => setHasHydrated(useCartStore.persist.hasHydrated()), [setHasHydrated]);

  if (!hasHydrated) return null;
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  return count > 0 ? <span className="absolute -right-5 -top-3 rounded-full bg-amber-400 px-2 text-xs text-slate-950">{count}</span> : null;
}
