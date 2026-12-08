import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import Cart from "@/models/cart";
import Product from "@/models/product";
import Order from "@/models/order";
import mongoose from "mongoose";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  await connectToDatabase();
  const query = user.role === "ADMIN" ? {} : { user: user.id };
  const orders = await Order.find(query).populate("user", "name email").sort({ createdAt: -1 }).lean();
  return NextResponse.json({ success: true, data: orders });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  let body: { fullName: string; phone: string; addressLine: string; city: string; state: string; pincode: string };
  try { body = await request.json(); } catch { return NextResponse.json({ success: false, message: "Malformed JSON" }, { status: 400 }); }
  await connectToDatabase();
  const cart = await Cart.findOne({ user: user.id });
  if (!cart || cart.items.length === 0) return NextResponse.json({ success: false, message: "Your cart is empty" }, { status: 409 });

  const items: Array<{ product: mongoose.Types.ObjectId; name: string; image: string; price: number; variant: string; quantity: number }> = [];
  let subtotal = 0;
  for (const row of cart.items) {
    const product = await Product.findOne({ _id: row.product, isActive: true });
    if (!product) return NextResponse.json({ success: false, message: "An item in your cart is no longer available" }, { status: 409 });
    if (product.stock < row.quantity) return NextResponse.json({ success: false, message: `${product.name} does not have enough stock` }, { status: 409 });
    const line = { product: product._id, name: product.name, image: product.images?.[0] || "", price: product.price, variant: row.variant || "", quantity: row.quantity };
    items.push(line);
    subtotal += product.price * row.quantity;
  }
  const shippingFee = subtotal >= 100 ? 0 : 9.99;
  const total = subtotal + shippingFee;
  const session = await mongoose.startSession();
  let order;
  try {
    await session.withTransaction(async () => {
      for (const item of items) {
        await Product.updateOne({ _id: item.product, stock: { $gte: item.quantity } }, { $inc: { stock: -item.quantity } }, { session });
      }
      [order] = await Order.create([{
        orderNumber: `WM-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
        user: user.id,
        items,
        shippingAddress: body,
        subtotal,
        shippingFee,
        total,
        paymentMethod: "COD",
        status: "PENDING",
        statusHistory: [{ status: "PENDING", changedBy: user.id, role: user.role, note: "Order placed", changedAt: new Date() }],
      }], { session });
      await Cart.updateOne({ user: user.id }, { $set: { items: [] } }, { session });
    });
  } finally {
    await session.endSession();
  }
  return NextResponse.json({ success: true, data: order, message: "Order placed" }, { status: 201 });
}
