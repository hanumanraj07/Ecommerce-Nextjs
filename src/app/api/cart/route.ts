import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import Cart from "@/models/cart";
import Product from "@/models/product";

export async function GET() {
	const user = await getCurrentUser();
	if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
	await connectToDatabase();
	const cart = await Cart.findOne({ user: user.id }).populate("items.product").lean();
	return NextResponse.json({ success: true, data: cart?.items || [] });
}

export async function PUT(request: Request) {
	const user = await getCurrentUser();
	if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
	let body: { items?: Array<{ productId: string; variant?: string; quantity: number }> };
	try { body = await request.json(); } catch { return NextResponse.json({ success: false, message: "Malformed JSON" }, { status: 400 }); }
	await connectToDatabase();
	const existing = await Cart.findOne({ user: user.id });
	const merged = new Map<string, { product: string; variant: string; quantity: number }>();
	for (const row of existing?.items || []) {
		const key = `${row.product}:${row.variant || ""}`;
		merged.set(key, { product: row.product.toString(), variant: row.variant || "", quantity: row.quantity });
	}
	for (const row of body.items || []) {
		if (!row.productId) continue;
		const product = await Product.findOne({ _id: row.productId, isActive: true }).lean();
		if (!product) continue;
		const key = `${row.productId}:${row.variant || ""}`;
		const previous = merged.get(key);
		merged.set(key, {
			product: row.productId,
			variant: row.variant || "",
			quantity: Math.min((previous?.quantity || 0) + row.quantity, product.stock),
		});
	}
	const items = Array.from(merged.values()).filter((row) => row.quantity > 0);
	await Cart.findOneAndUpdate({ user: user.id }, { items }, { upsert: true, new: true });
	return NextResponse.json({ success: true, data: items });
}
