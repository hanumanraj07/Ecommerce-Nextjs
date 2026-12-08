import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Product from "@/models/product";
import { getCurrentUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function GET(request: Request) {
	await connectToDatabase();
	const { searchParams } = new URL(request.url);
	const page = Math.max(1, Number(searchParams.get("page") || 1));
	const limit = Math.min(48, Math.max(1, Number(searchParams.get("limit") || 12)));
	const search = searchParams.get("search")?.trim();
	const category = searchParams.get("category");
	const subCategory = searchParams.get("subCategory");
	const sort = searchParams.get("sort");
	const query: Record<string, unknown> = { isActive: true };
	if (search) query.$text = { $search: search };
	if (category) query.category = category;
	if (subCategory) query.subCategory = subCategory;
	const sortQuery: Record<string, 1 | -1> =
		sort === "price" ? { price: 1 } :
		sort === "price-desc" ? { price: -1 } :
		sort === "rating" ? { rating: -1 } : { createdAt: -1 };
	const [items, total] = await Promise.all([
		Product.find(query).sort(sortQuery).skip((page - 1) * limit).limit(limit).lean(),
		Product.countDocuments(query),
	]);
	return NextResponse.json({ success: true, data: items, page, pages: Math.ceil(total / limit), total });
}

export async function POST(request: Request) {
	const user = await getCurrentUser();
	if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
	if (user.role !== "ADMIN") return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
	let body: unknown;
	try { body = await request.json(); } catch { return NextResponse.json({ success: false, message: "Malformed JSON" }, { status: 400 }); }
	await connectToDatabase();
	const product = await Product.create(body as Record<string, unknown>);
	revalidatePath("/");
	revalidatePath("/products");
	return NextResponse.json({ success: true, data: product, message: "Product created" }, { status: 201 });
}
