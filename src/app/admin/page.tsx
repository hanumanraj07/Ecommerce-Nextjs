import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/order";
import Product from "@/models/product";
import User from "@/models/user";
import RevenueEntry from "@/models/revenue-entry";
import { formatMoney } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  await connectToDatabase();
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const [totalOrders, pending, inProgress, delivered, cancelledRejected, returnRequests, totalProducts, lowStock, totalCustomers, todayRevenue] = await Promise.all([
    Order.countDocuments(),
    Order.countDocuments({ status: "PENDING" }),
    Order.countDocuments({ status: { $in: ["CONFIRMED", "SHIPPED"] } }),
    Order.countDocuments({ status: "DELIVERED" }),
    Order.countDocuments({ status: { $in: ["CANCELLED", "REJECTED"] } }),
    Order.countDocuments({ status: "RETURN_REQUESTED" }),
    Product.countDocuments({ isActive: true }),
    Product.countDocuments({ isActive: true, stock: { $lte: 5 } }),
    User.countDocuments({ role: "USER" }),
    RevenueEntry.aggregate([{ $match: { createdAt: { $gte: today } } }, { $group: { _id: null, total: { $sum: "$amount" } } }]),
  ]);
  const cards = [
    ["Total orders", totalOrders], ["Pending", pending], ["In progress", inProgress], ["Delivered", delivered],
    ["Cancelled / rejected", cancelledRejected], ["Return requests", returnRequests], ["Total products", totalProducts],
    ["Low stock", lowStock], ["Customers", totalCustomers], ["Today's revenue", `$${formatMoney(todayRevenue[0]?.total || 0)}`],
  ];
  const recent = await Order.find().populate("user", "name email").sort({ createdAt: -1 }).limit(8).lean();
  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map(([label, value]) => <article key={String(label)} className="rounded-xl bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-2xl font-bold">{value}</p></article>)}
      </div>
      <section className="mt-8 rounded-xl bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold">Recent orders</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b"><th className="py-3">Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>{recent.map((order) => <tr key={order._id.toString()} className="border-b"><td className="py-3"><a href={`/admin/orders/${order._id}`} className="font-semibold text-blue-700">{order.orderNumber}</a></td><td>{(order.user as unknown as { name: string }).name}</td><td>${formatMoney(order.total)}</td><td>{order.status}</td></tr>)}</tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
