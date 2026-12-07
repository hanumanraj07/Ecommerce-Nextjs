import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/order";
import Product from "@/models/product";
import User from "@/models/user";
import RevenueEntry from "@/models/revenue-entry";

export async function GET() {
	const user = await getCurrentUser();
	if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
	if (user.role !== "ADMIN") return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
	await connectToDatabase();
	const now = new Date();
	const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
	const day = startToday.getDay() || 7;
	const startWeek = new Date(startToday);
	startWeek.setDate(startToday.getDate() - day + 1);
	const [totalOrders, pending, inProgress, delivered, cancelledRejected, returnRequests, totalProducts, lowStock, totalCustomers, todayRevenue] = await Promise.all([
		Order.countDocuments(), Order.countDocuments({ status: "PENDING" }),
		Order.countDocuments({ status: { $in: ["CONFIRMED", "SHIPPED"] } }),
		Order.countDocuments({ status: "DELIVERED" }),
		Order.countDocuments({ status: { $in: ["CANCELLED", "REJECTED"] } }),
		Order.countDocuments({ status: "RETURN_REQUESTED" }),
		Product.countDocuments({ isActive: true }),
		Product.countDocuments({ isActive: true, stock: { $lte: 5 } }),
		User.countDocuments({ role: "USER" }),
		RevenueEntry.aggregate([{ $match: { createdAt: { $gte: startToday } } }, { $group: { _id: null, total: { $sum: "$amount" } } }]),
	]);
	return NextResponse.json({
		success: true,
		data: {
			totalOrders, pending, inProgress, delivered, cancelledRejected, returnRequests,
			totalProducts, lowStock, totalCustomers,
			todayRevenue: todayRevenue[0]?.total || 0,
		},
	});
}
