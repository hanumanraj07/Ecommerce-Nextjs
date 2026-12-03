import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
	hashToken,
	SESSION_COOKIE,
	sessionCookieOptions,
} from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import Session from "@/models/session";

export async function POST() {
	try {
		const cookieStore = await cookies();
		const token = cookieStore.get(SESSION_COOKIE)?.value;

		if (token) {
			await connectToDatabase();
			await Session.deleteOne({ tokenHash: hashToken(token) });
		}

		const response = NextResponse.json({ success: true });
		response.cookies.set(SESSION_COOKIE, "", {
			...sessionCookieOptions,
			maxAge: 0,
		});
		return response;
	} catch (error) {
		console.error("Logout failed:", error);
		return NextResponse.json(
			{ success: false, message: "Unable to log out" },
			{ status: 500 },
		);
	}
}
