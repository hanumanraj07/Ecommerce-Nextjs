import { NextResponse } from "next/server";
import {
	createSession,
	hashPassword,
	SESSION_COOKIE,
	sessionCookieOptions,
} from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/user";
import { signupSchema } from "@/schema/user";

export async function POST(request: Request) {
	let body: unknown;

	try {
		body = await request.json();
	} catch {
		return NextResponse.json(
			{ success: false, data: null, message: "Invalid JSON body" },
			{ status: 400 },
		);
	}

	const result = signupSchema.safeParse(body);

	if (!result.success) {
		return NextResponse.json(
			{
				success: false,
				data: null,
				message: result.error.issues[0]?.message ?? "Invalid registration details",
			},
			{ status: 400 },
		);
	}

	try {
		await connectToDatabase();

		const { name, email, password } = result.data;
		const existingUser = await User.findOne({ email }).lean();

		if (existingUser) {
			return NextResponse.json(
				{
					success: false,
					data: null,
					message: "An account with this email already exists",
				},
				{ status: 409 },
			);
		}

		const passwordHash = await hashPassword(password);
		const user = await User.create({ name, email, passwordHash });
		const token = await createSession(user._id.toString());

		const response = NextResponse.json(
			{
				success: true,
				data: {
					user: {
						id: user._id.toString(),
						name: user.name,
						email: user.email,
					},
				},
				message: "Registration complete",
			},
			{ status: 201 },
		);

		response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions);

		return response;
	} catch (error) {
		if (
			typeof error === "object" &&
			error !== null &&
			"code" in error &&
			error.code === 11000
		) {
			return NextResponse.json(
				{
					success: false,
					data: null,
					message: "An account with this email already exists",
				},
				{ status: 409 },
			);
		}

		console.error("Registration failed:", error);
		return NextResponse.json(
			{ success: false, data: null, message: "Unable to create account" },
			{ status: 500 },
		);
	}
}
