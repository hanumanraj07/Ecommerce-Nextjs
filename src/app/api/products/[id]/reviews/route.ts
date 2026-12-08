import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import Review from "@/models/review";
import Product from "@/models/product";
import Order from "@/models/order";
import { revalidatePath } from "next/cache";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  await connectToDatabase();
  const { id } = await params;
  const reviews = await Review.find({ product: id }).populate("user", "name").sort({ createdAt: -1 }).lean();
  return NextResponse.json({ success: true, data: reviews });
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  let body: { rating?: number; comment?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ success: false, message: "Malformed JSON" }, { status: 400 }); }
  if (!Number.isInteger(body.rating) || body.rating! < 1 || body.rating! > 5 || !body.comment?.trim()) {
    return NextResponse.json({ success: false, message: "Rating and comment are required" }, { status: 400 });
  }
  await connectToDatabase();
  const { id } = await params;
  const purchased = await Order.exists({ user: user.id, status: "DELIVERED", "items.product": id });
  if (!purchased) return NextResponse.json({ success: false, message: "Only customers who received this product can review it" }, { status: 403 });
  try {
    await Review.findOneAndUpdate(
      { product: id, user: user.id },
      { rating: body.rating, comment: body.comment.trim() },
      { upsert: true, new: true, runValidators: true },
    );
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      return NextResponse.json({ success: false, message: "You already reviewed this product" }, { status: 409 });
    }
    throw error;
  }
  const stats = await Review.aggregate([{ $match: { product: (await Product.findById(id))._id } }, { $group: { _id: null, rating: { $avg: "$rating" }, count: { $sum: 1 } } }]);
  await Product.findByIdAndUpdate(id, { rating: stats[0]?.rating || 0, numReviews: stats[0]?.count || 0 });
  revalidatePath(`/products/${id}`);
  return NextResponse.json({ success: true, message: "Review saved" }, { status: 201 });
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  await connectToDatabase();
  const { id } = await params;
  const review = await Review.findOneAndDelete({ product: id, user: user.id });
  if (!review) return NextResponse.json({ success: false, message: "Review not found" }, { status: 404 });
  const stats = await Review.aggregate([
    { $match: { product: review.product } },
    { $group: { _id: null, rating: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  await Product.findByIdAndUpdate(id, { rating: stats[0]?.rating || 0, numReviews: stats[0]?.count || 0 });
  revalidatePath(`/products/${id}`);
  return new NextResponse(null, { status: 204 });
}
