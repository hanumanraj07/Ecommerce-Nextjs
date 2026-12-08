import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/order";
import { formatMoney } from "@/lib/format";

export default async function OrderSuccessPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  await connectToDatabase();
  const order = await Order.findById(id).lean();
  if (!order || order.user.toString() !== user.id) notFound();
  return (
    <main className="mx-auto max-w-xl px-6 py-16 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl">✓</div>
      <h1 className="mt-5 text-3xl font-bold">Order placed</h1>
      <p className="mt-3 text-slate-600">{order.orderNumber}</p>
      <p className="mt-2 text-lg font-bold">${formatMoney(order.total)} · Pending</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href={`/orders/${order._id}`} className="rounded bg-slate-950 px-5 py-3 font-semibold text-white">View order</Link>
        <Link href="/products" className="rounded border px-5 py-3 font-semibold">Continue shopping</Link>
      </div>
    </main>
  );
}
