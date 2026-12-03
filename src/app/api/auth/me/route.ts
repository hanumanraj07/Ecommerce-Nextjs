import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
	try {
		const user = await getCurrentUser();

		if (!user) {
			return NextResponse.json(
				{ success: false, message: "Authentication required" },
				{ status: 401 },
			);
		}

		return NextResponse.json({ success: true, data: { user } });
	} catch (error) {
		console.error("Session check failed:", error);
		return NextResponse.json(
			{ success: false, message: "Unable to check session" },
			{ status: 500 },
		);
	}
}
