import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Product from "@/models/product";
import { getCurrentUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
	await connectToDatabase();
	const { id } = await params;
	const product = await Product.findOne({ _id: id, isActive: true }).lean();
	if (!product) return NextResponse.json({ success: false, message: "Product not found" }, { status: 404 });
	revalidatePath("/");
	revalidatePath("/products");
	revalidatePath(`/products/${id}`);
	return NextResponse.json({ success: true, data: product });
}

async function requireAdmin() {
	const user = await getCurrentUser();
	if (!user) return { error: NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 }) };
	if (user.role !== "ADMIN") return { error: NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 }) };
	return { user };
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
	const auth = await requireAdmin();
	if (auth.error) return auth.error;
	let body: unknown;
	try { body = await request.json(); } catch { return NextResponse.json({ success: false, message: "Malformed JSON" }, { status: 400 }); }
	await connectToDatabase();
	const { id } = await params;
	const product = await Product.findByIdAndUpdate(id, body as Record<string, unknown>, { new: true, runValidators: true });
	if (!product) return NextResponse.json({ success: false, message: "Product not found" }, { status: 404 });
	return NextResponse.json({ success: true, data: product });
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
	return PUT(request, context);
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
	const auth = await requireAdmin();
	if (auth.error) return auth.error;
	await connectToDatabase();
	const { id } = await params;
	const product = await Product.findByIdAndUpdate(id, { isActive: false }, { new: true });
	if (!product) return NextResponse.json({ success: false, message: "Product not found" }, { status: 404 });
	revalidatePath("/");
	revalidatePath("/products");
	revalidatePath(`/products/${id}`);
	return new NextResponse(null, { status: 204 });
}
