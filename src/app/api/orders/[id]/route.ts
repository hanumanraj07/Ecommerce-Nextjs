import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import Order from "@/models/order";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  await connectToDatabase();
  const { id } = await params;
  const order = await Order.findById(id).populate("user", "name email").lean();
  if (!order || (user.role !== "ADMIN" && order.user._id.toString() !== user.id)) {
    return NextResponse.json({ success: false, message: "Order not found" }, { status: 404 });
  }
  return NextResponse.json({ success: true, data: order });
}
