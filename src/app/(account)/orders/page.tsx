import Link from "next/link";
import { requireUser } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/order";
import { formatMoney } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser();
  const params = await searchParams;
  const filter = typeof params.status === "string" ? params.status : "";
  await connectToDatabase();
  const query: Record<string, unknown> = { user: user.id };
  if (filter) query.status = filter;
  const orders = await Order.find(query).sort({ createdAt: -1 }).lean();
  return (
    <section>
      <h1 className="text-3xl font-bold">My Orders</h1>
      <div className="mt-5 flex flex-wrap gap-2">
        {["", "PENDING", "DELIVERED", "CANCELLED", "RETURN_REQUESTED"].map((status) => (
          <Link key={status} href={status ? `/orders?status=${status}` : "/orders"} className={`rounded-full border px-3 py-1 text-sm ${filter === status ? "bg-slate-950 text-white" : ""}`}>{status || "All"}</Link>
        ))}
      </div>
      <div className="mt-6 space-y-4">
        {orders.map((order) => (
          <Link key={order._id.toString()} href={`/orders/${order._id}`} className="block rounded-xl border p-5">
            <div className="flex items-center justify-between">
              <div><p className="font-semibold">{order.orderNumber}</p><p className="mt-1 text-sm text-slate-500">{order.items.length} items · {new Date(order.createdAt).toLocaleDateString()}</p></div>
              <div className="text-right"><p className="font-bold">${formatMoney(order.total)}</p><p className="mt-1 text-sm text-blue-700">{order.status}</p></div>
            </div>
          </Link>
        ))}
        {orders.length === 0 && <p className="rounded-xl border p-8 text-center text-slate-500">No orders found.</p>}
      </div>
    </section>
  );
}
