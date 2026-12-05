import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import { canTransition } from "@/lib/order-status";
import Order from "@/models/order";
import Product from "@/models/product";
import RevenueEntry from "@/models/revenue-entry";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  let body: { action?: "cancel" | "return"; status?: string; reason?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ success: false, message: "Malformed JSON" }, { status: 400 }); }
  if (!body.reason?.trim()) return NextResponse.json({ success: false, message: "A reason is required" }, { status: 400 });
  await connectToDatabase();
  const { id } = await params;
  const order = await Order.findById(id);
  if (!order || (user.role !== "ADMIN" && order.user.toString() !== user.id)) return NextResponse.json({ success: false, message: "Order not found" }, { status: 404 });

  let nextStatus = body.status;
  if (!nextStatus) {
    if (body.action === "cancel") nextStatus = "CANCELLED";
    if (body.action === "return") nextStatus = "RETURN_REQUESTED";
  }
  if (!nextStatus || !canTransition(order.status, nextStatus as never)) return NextResponse.json({ success: false, message: "Invalid status transition" }, { status: 409 });
  if (nextStatus === "RETURN_REQUESTED" && user.role !== "USER") return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
  if (["CONFIRMED", "SHIPPED", "DELIVERED", "REJECTED", "RETURNED", "RETURN_REJECTED"].includes(nextStatus) && user.role !== "ADMIN") return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });

  if (["CANCELLED", "REJECTED", "RETURNED"].includes(nextStatus)) {
    for (const item of order.items) await Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } });
  }
  if (nextStatus === "DELIVERED") order.deliveredAt = new Date();
  if (nextStatus === "DELIVERED") await RevenueEntry.create({ order: order._id, type: "SALE", amount: order.total });
  if (nextStatus === "RETURNED") await RevenueEntry.create({ order: order._id, type: "REFUND", amount: -order.total });

  order.status = nextStatus;
  order.statusHistory.push({ status: nextStatus, changedBy: user.id, role: user.role, note: body.reason, changedAt: new Date() });
  await order.save();
  return NextResponse.json({ success: true, data: order, message: "Order updated" });
}
