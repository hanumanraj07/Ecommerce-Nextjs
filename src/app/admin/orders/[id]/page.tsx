import { notFound } from "next/navigation";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/order";
import AdminOrderActions from "@/components/admin/AdminOrderActions";
import { formatMoney } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await connectToDatabase();
  const order = await Order.findById(id).populate("user", "name email").lean();
  if (!order) notFound();
  const customer = order.user as unknown as { name: string; email: string };
  return (
    <main className="p-8">
      <div className="flex items-start justify-between"><div><h1 className="text-3xl font-bold">{order.orderNumber}</h1><p className="mt-1 text-slate-500">{customer.name} · {customer.email}</p></div><span className="rounded-full bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700">{order.status}</span></div>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <section className="rounded-xl bg-white p-5"><h2 className="font-bold">Items</h2>{(order.items as Array<{ product: { toString(): string }; name: string; quantity: number; price: number }>).map((item) => <div key={item.product.toString()} className="mt-3 flex justify-between border-t pt-3"><span>{item.name} × {item.quantity}</span><span>${formatMoney(Number(item.price) * item.quantity)}</span></div>)}</section>
        <section className="rounded-xl bg-white p-5"><h2 className="font-bold">Shipping</h2><p className="mt-3 text-sm leading-6">{order.shippingAddress.fullName}<br />{order.shippingAddress.addressLine}<br />{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.pincode}</p></section>
      </div>
      <section className="mt-6 rounded-xl bg-white p-5"><h2 className="font-bold">Status timeline</h2>{(order.statusHistory as Array<{ status: string; note: string }>).map((history, index) => <p key={index} className="mt-3 border-l-2 border-blue-500 pl-3">{history.status} · {history.note}</p>)}</section>
      <div className="mt-6"><AdminOrderActions orderId={order._id.toString()} status={order.status} /></div>
    </main>
  );
}
