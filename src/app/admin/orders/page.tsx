import Link from "next/link";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/order";
import { formatMoney } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await connectToDatabase();
  const params = await searchParams;
  const status = typeof params.status === "string" ? params.status : "PENDING";
  const search = typeof params.search === "string" ? params.search : "";
  const query: Record<string, unknown> = status && status !== "ALL" ? { status } : {};
  if (search) query.orderNumber = new RegExp(search, "i");
  const orders = await Order.find(query).populate("user", "name email").sort({ createdAt: -1 }).limit(100).lean();
  const statuses = ["ALL", "PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED", "REJECTED", "RETURN_REQUESTED", "RETURNED"];
  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold">Orders</h1>
      <form className="mt-5 flex gap-3"><input name="search" defaultValue={search} aria-label="Search by order number" placeholder="Search order number" className="rounded border px-3 py-2" /><button className="rounded bg-slate-950 px-4 py-2 text-white">Search</button></form>
      <div className="mt-5 flex flex-wrap gap-2">{statuses.map((item) => <Link key={item} href={`/admin/orders?status=${item}`} className={`rounded-full border px-3 py-1 text-sm ${status === item ? "bg-slate-950 text-white" : "bg-white"}`}>{item}</Link>)}</div>
      <div className="mt-6 overflow-x-auto rounded-xl bg-white">
        <table className="w-full text-left text-sm"><thead><tr className="border-b"><th className="p-4">Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>{orders.map((order) => <tr key={order._id.toString()} className="border-b"><td className="p-4"><Link href={`/admin/orders/${order._id}`} className="font-semibold text-blue-700">{order.orderNumber}</Link></td><td>{(order.user as unknown as { name: string }).name}</td><td>{order.items.length}</td><td>${formatMoney(order.total)}</td><td>{order.status}</td></tr>)}</tbody>
        </table>
      </div>
    </main>
  );
}
