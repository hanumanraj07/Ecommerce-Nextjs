import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/order";
import OrderActions from "@/components/orders/OrderActions";
import { formatMoney } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  await connectToDatabase();
  const order = await Order.findById(id).lean();
  if (!order || order.user.toString() !== user.id) notFound();

  return (
    <section>
      <div className="flex items-start justify-between">
        <div><h1 className="text-3xl font-bold">{order.orderNumber}</h1><p className="mt-1 text-slate-500">Placed {new Date(order.createdAt).toLocaleString()}</p></div>
        <span className="rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">{order.status}</span>
      </div>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border p-5">
          <h2 className="font-semibold">Items</h2>
          {(order.items as Array<{ product: { toString(): string }; name: string; quantity: number; price: number }>).map((item) => <div key={item.product.toString()} className="mt-3 flex justify-between border-t pt-3"><span>{item.name} × {item.quantity}</span><span>${formatMoney(Number(item.price) * item.quantity)}</span></div>)}
        </div>
        <div className="rounded-xl border p-5">
          <h2 className="font-semibold">Shipping address</h2>
          <p className="mt-3 text-sm leading-6">{order.shippingAddress.fullName}<br />{order.shippingAddress.addressLine}<br />{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.pincode}<br />{order.shippingAddress.phone}</p>
        </div>
      </div>
      <div className="mt-6 rounded-xl border p-5">
        <h2 className="font-semibold">Status timeline</h2>
        <div className="mt-4 space-y-3">
          {(order.statusHistory as Array<{ status: string; note: string; changedAt: Date }>).map((history, index) => <div key={index} className="border-l-2 border-blue-500 pl-4"><p className="font-semibold">{history.status}</p><p className="text-sm text-slate-500">{history.note} · {new Date(history.changedAt).toLocaleString()}</p></div>)}
        </div>
      </div>
      <div className="mt-6 flex justify-end"><OrderActions orderId={order._id.toString()} status={order.status} deliveredAt={order.deliveredAt?.toISOString()} /></div>
    </section>
  );
}
