import { NextResponse } from "next/server";
import {
	createSession,
	SESSION_COOKIE,
	sessionCookieOptions,
	verifyPassword,
} from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/user";
import { loginSchema } from "@/schema/user";

const DUMMY_PASSWORD_HASH =
	"scrypt$ZHVtbXktc2FsdC1mb3Itd2hvbGVtYXJ0$" +
	"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==";

export async function POST(request: Request) {
	let body: unknown;

	try {
		body = await request.json();
	} catch {
		return NextResponse.json(
			{ success: false, message: "Invalid JSON body" },
			{ status: 400 },
		);
	}

	const parsed = loginSchema.safeParse(body);

	if (!parsed.success) {
		return NextResponse.json(
			{
				success: false,
				message: parsed.error.issues[0]?.message ?? "Invalid login details",
			},
			{ status: 400 },
		);
	}

	try {
		await connectToDatabase();

		const { email, password } = parsed.data;
		const user = await User.findOne({ email }).select("+passwordHash");
		const passwordMatches = await verifyPassword(
			password,
			user?.passwordHash || DUMMY_PASSWORD_HASH,
		);

		if (!user || !passwordMatches) {
			return NextResponse.json(
				{ success: false, message: "Invalid email or password" },
				{ status: 401 },
			);
		}

		const token = await createSession(user._id.toString());
		const response = NextResponse.json({
			success: true,
			data: {
				user: {
					id: user._id.toString(),
					name: user.name,
					email: user.email,
				},
			},
		});

		response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions);
		return response;
	} catch (error) {
		console.error("Login failed:", error);
		return NextResponse.json(
			{ success: false, message: "Unable to sign in" },
			{ status: 500 },
		);
	}
}
