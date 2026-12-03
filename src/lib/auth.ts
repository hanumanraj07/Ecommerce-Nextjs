import {
	createHash,
	randomBytes,
	scrypt as scryptCallback,
	timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { connectToDatabase } from "@/lib/mongodb";
import Session from "@/models/session";
import User from "@/models/user";

const scrypt = promisify(scryptCallback);
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const PASSWORD_KEY_LENGTH = 64;

export const SESSION_COOKIE = "wholemart_session";
export const sessionCookieOptions = {
	httpOnly: true,
	secure: process.env.NODE_ENV === "production",
	sameSite: "lax" as const,
	path: "/",
	maxAge: SESSION_TTL_MS / 1000,
};

export type AuthUser = {
	id: string;
	name: string;
	email: string;
	role: "USER" | "ADMIN";
};

export function hashToken(token: string) {
	return createHash("sha256").update(token).digest("hex");
}

export async function hashPassword(password: string) {
	const salt = randomBytes(16);
	const derivedKey = (await scrypt(password, salt, PASSWORD_KEY_LENGTH)) as Buffer;

	return `scrypt$${salt.toString("base64")}$${derivedKey.toString("base64")}`;
}

export async function verifyPassword(password: string, encodedHash: string) {
	const [algorithm, encodedSalt, encodedKey] = encodedHash.split("$");

	if (algorithm !== "scrypt" || !encodedSalt || !encodedKey) {
		return false;
	}

	const salt = Buffer.from(encodedSalt, "base64");
	const expectedKey = Buffer.from(encodedKey, "base64");

	if (expectedKey.length !== PASSWORD_KEY_LENGTH) {
		return false;
	}

	const actualKey = (await scrypt(
		password,
		salt,
		PASSWORD_KEY_LENGTH,
	)) as Buffer;

	return timingSafeEqual(actualKey, expectedKey);
}

export async function createSession(userId: string) {
	const token = randomBytes(32).toString("base64url");

	await Session.create({
		userId,
		tokenHash: hashToken(token),
		expiresAt: new Date(Date.now() + SESSION_TTL_MS),
	});

	return token;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
	const token = (await cookies()).get(SESSION_COOKIE)?.value;

	if (!token) {
		return null;
	}

	await connectToDatabase();

	const session = await Session.findOne({
		tokenHash: hashToken(token),
		expiresAt: { $gt: new Date() },
	})
		.select("userId")
		.lean();

	if (!session) {
		return null;
	}

	const user = await User.findById(session.userId).select("name email role").lean();

	if (!user) {
		return null;
	}

	return {
		id: user._id.toString(),
		name: user.name,
		email: user.email,
		role: user.role,
	};
}
