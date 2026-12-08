"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useCartStore } from "@/lib/stores/cart.store";
import { formatMoney } from "@/lib/format";

const checkoutSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required"),
  phone: z.string().trim().min(7, "Phone is required"),
  addressLine: z.string().trim().min(5, "Address is required"),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().trim().min(2, "State is required"),
  pincode: z.string().trim().min(4, "Pincode is required"),
});

type CheckoutValues = z.infer<typeof checkoutSchema>;

export default function CheckoutPage() {
  const router = useRouter();
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const subtotal = items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
  const shippingFee = subtotal >= 100 ? 0 : subtotal === 0 ? 0 : 9.99;
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
  });

  async function placeOrder(values: CheckoutValues) {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Unable to place order");
    clearCart();
    router.push(`/orders/${result.data._id}/success`);
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="text-3xl font-bold">Checkout</h1>
      {items.length === 0 ? (
        <p className="mt-6 text-slate-500">Your cart is empty. <a href="/products" className="font-semibold text-blue-700">Shop now</a></p>
      ) : (
        <form onSubmit={handleSubmit(async (values) => {
          try { await placeOrder(values); } catch (error) { alert(error instanceof Error ? error.message : "Unable to place order"); }
        })} className="mt-6 grid gap-8 md:grid-cols-[1fr_320px]">
          <section className="space-y-4 rounded-xl border p-6">
            {([
              ["fullName", "Full name"],
              ["phone", "Phone"],
              ["addressLine", "Address line"],
              ["city", "City"],
              ["state", "State"],
              ["pincode", "Pincode"],
            ] as const).map(([name, label]) => (
              <div key={name}>
                <label htmlFor={name} className="mb-1 block text-sm font-semibold">{label}</label>
                <input id={name} {...register(name)} className="w-full rounded border px-3 py-2" aria-describedby={`${name}-error`} />
                {errors[name] && <p id={`${name}-error`} role="alert" className="mt-1 text-sm text-red-700">{errors[name]?.message}</p>}
              </div>
            ))}
            <p className="font-semibold">Payment: Cash on Delivery</p>
          </section>
          <aside className="h-fit rounded-xl border p-5">
            {items.map((item) => <div key={`${item.productId}:${item.variant}`} className="flex justify-between border-b py-2 text-sm"><span>{item.name} × {item.quantity}</span><span>${formatMoney(Number(item.price) * item.quantity)}</span></div>)}
            <div className="mt-4 flex justify-between"><span>Subtotal</span><span>${formatMoney(subtotal)}</span></div>
            <div className="mt-2 flex justify-between"><span>Shipping</span><span>${formatMoney(shippingFee)}</span></div>
            <div className="mt-4 flex justify-between border-t pt-4 text-lg font-bold"><span>Total</span><span>${formatMoney(subtotal + shippingFee)}</span></div>
            <button type="submit" disabled={isSubmitting} className="mt-6 w-full rounded bg-slate-950 px-5 py-3 font-semibold text-white disabled:opacity-60">{isSubmitting ? "Placing order..." : "Place order"}</button>
          </aside>
        </form>
      )}
    </main>
  );
}
