import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { Router } from "express";
import { z } from "zod";
import Session from "../models/Session.js";
import User from "../models/User.js";

const router = Router();
const scrypt = promisify(scryptCallback);

const SESSION_COOKIE = "wholemart_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const PASSWORD_KEY_LENGTH = 64;
const DUMMY_PASSWORD_HASH =
	"scrypt$ZHVtbXktc2FsdC1mb3Itd2hvbGVtYXJ0$" +
	"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==";

const registerSchema = z.object({
	name: z.string().trim().min(1).max(80),
	email: z.string().trim().email().max(254).transform((email) => email.toLowerCase()),
	password: z.string().min(8).max(128),
});

const loginSchema = z.object({
	email: z.string().trim().email().max(254).transform((email) => email.toLowerCase()),
	password: z.string().min(1).max(128),
});

function hashToken(token) {
	return createHash("sha256").update(token).digest("hex");
}

async function hashPassword(password) {
	const salt = randomBytes(16);
	const derivedKey = await scrypt(password, salt, PASSWORD_KEY_LENGTH);

	return `scrypt$${salt.toString("base64")}$${derivedKey.toString("base64")}`;
}

async function verifyPassword(password, encodedHash) {
	const [algorithm, encodedSalt, encodedKey] = encodedHash.split("$");

	if (algorithm !== "scrypt" || !encodedSalt || !encodedKey) {
		return false;
	}

	const salt = Buffer.from(encodedSalt, "base64");
	const expectedKey = Buffer.from(encodedKey, "base64");

	if (expectedKey.length !== PASSWORD_KEY_LENGTH) {
		return false;
	}

	const actualKey = await scrypt(password, salt, PASSWORD_KEY_LENGTH);
	return timingSafeEqual(actualKey, expectedKey);
}

function getSessionToken(req) {
	const cookie = req.get("cookie");
	const sessionCookie = cookie
		?.split(";")
		.map((part) => part.trim())
		.find((part) => part.startsWith(`${SESSION_COOKIE}=`));

	return sessionCookie?.slice(SESSION_COOKIE.length + 1) || null;
}

function setSessionCookie(res, token) {
	res.cookie(SESSION_COOKIE, token, {
		httpOnly: true,
		secure: process.env.NODE_ENV === "production",
		sameSite: "lax",
		path: "/",
		maxAge: SESSION_TTL_MS,
	});
}

async function createSession(user, res) {
	const token = randomBytes(32).toString("base64url");

	await Session.create({
		userId: user._id,
		tokenHash: hashToken(token),
		expiresAt: new Date(Date.now() + SESSION_TTL_MS),
	});

	setSessionCookie(res, token);
}

function publicUser(user) {
	return {
		id: user._id.toString(),
		name: user.name,
		email: user.email,
	};
}

router.post("/register", async (req, res) => {
	const parsed = registerSchema.safeParse(req.body);

	if (!parsed.success) {
		res.status(400).json({
			success: false,
			message: "Invalid registration details",
			errors: parsed.error.issues.map(({ path, message }) => ({
				field: path.join("."),
				message,
			})),
		});
		return;
	}

	const { name, email, password } = parsed.data;
	const passwordHash = await hashPassword(password);

	try {
		const user = await User.create({ name, email, passwordHash });
		await createSession(user, res);

		res.status(201).json({ success: true, data: { user: publicUser(user) } });
	} catch (error) {
		if (error?.code === 11000) {
			res.status(409).json({
				success: false,
				message: "An account with this email already exists",
			});
			return;
		}

		throw error;
	}
});

router.post("/login", async (req, res) => {
	const parsed = loginSchema.safeParse(req.body);

	if (!parsed.success) {
		res.status(400).json({
			success: false,
			message: "Invalid login details",
			errors: parsed.error.issues.map(({ path, message }) => ({
				field: path.join("."),
				message,
			})),
		});
		return;
	}

	const { email, password } = parsed.data;
	const user = await User.findOne({ email }).select("+passwordHash");
	const passwordMatches = await verifyPassword(
		password,
		user?.passwordHash || DUMMY_PASSWORD_HASH,
	);

	if (!user || !passwordMatches) {
		res.status(401).json({ success: false, message: "Invalid email or password" });
		return;
	}

	await createSession(user, res);
	res.json({ success: true, data: { user: publicUser(user) } });
});

router.post("/logout", async (req, res) => {
	const token = getSessionToken(req);

	if (token) {
		await Session.deleteOne({ tokenHash: hashToken(token) });
	}

	res.clearCookie(SESSION_COOKIE, {
		httpOnly: true,
		secure: process.env.NODE_ENV === "production",
		sameSite: "lax",
		path: "/",
	});
	res.json({ success: true, message: "Logged out" });
});

router.get("/me", async (req, res) => {
	const token = getSessionToken(req);

	if (!token) {
		res.status(401).json({ success: false, message: "Authentication required" });
		return;
	}

	const session = await Session.findOne({
		tokenHash: hashToken(token),
		expiresAt: { $gt: new Date() },
	})
		.populate("userId", "name email")
		.lean();

	if (!session?.userId) {
		res.status(401).json({ success: false, message: "Authentication required" });
		return;
	}

	res.json({ success: true, data: { user: publicUser(session.userId) } });
});

export default router;
