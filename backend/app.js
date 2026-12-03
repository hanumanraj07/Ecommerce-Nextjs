import "dotenv/config";
import express from "express";
import authRouter from "./api/auth.js";
import { connectDB } from "./db.js";
import Product from "./models/Product.js";

const app = express();
const PORT = Number(process.env.PORT) || 3006;

app.use(express.json());

const allowedOrigins = new Set(
	(process.env.CLIENT_ORIGIN || "http://localhost:3000")
		.split(",")
		.map((origin) => origin.trim())
		.filter(Boolean),
);

app.use((req, res, next) => {
	const origin = req.get("origin");

	if (origin && allowedOrigins.has(origin)) {
		res.setHeader("Access-Control-Allow-Origin", origin);
		res.setHeader("Access-Control-Allow-Credentials", "true");
		res.vary("Origin");
	}

	if (req.method === "OPTIONS") {
		res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
		res.setHeader("Access-Control-Allow-Headers", "Content-Type");
		res.status(204).end();
		return;
	}

	next();
});

// Escape user input before putting it inside a RegExp.
function escapeRegex(value) {
	return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

app.use("/auth", authRouter);

app.get("/", (req, res) => {
	res.json({ success: true, message: "WholeMart API is running" });
});

app.get("/product/:id", async (req, res) => {
	const id = Number(req.params.id);

	if (Number.isNaN(id)) {
		res.status(400).json({ success: false, message: "Invalid product id" });
		return;
	}

	const product = await Product.findOne({ id }).lean();

	if (!product) {
		res.status(404).json({ success: false, message: "Product not found" });
		return;
	}

	res.json({ success: true, data: product });
});

app.get("/products", async (req, res) => {
	const { isActive, isFeatured, category, subcategory } = req.query;

	const limit = Math.max(1, Number(req.query.limit) || 10);
	const skip = Math.max(0, Number(req.query.skip) || 0);

	const filter = {};

	if (isActive !== undefined) {
		filter.isActive = isActive === "true";
	}

	if (isFeatured !== undefined) {
		filter.isFeatured = isFeatured === "true";
	}

	if (typeof category === "string") {
		filter.category = new RegExp(`^${escapeRegex(category)}$`, "i");
	}

	if (typeof subcategory === "string") {
		filter.subcategory = new RegExp(`^${escapeRegex(subcategory)}$`, "i");
	}

	const [total, data] = await Promise.all([
		Product.countDocuments(filter),
		Product.find(filter).sort({ _id: 1 }).skip(skip).limit(limit).lean(),
	]);

	res.json({
		success: true,
		total,
		limit,
		skip,
		data,
	});
});

// Express 5 forwards errors from async handlers here.
app.use((error, req, res, next) => {
	console.error(error);
	res.status(500).json({ success: false, message: "Internal server error" });
});

async function start() {
	await connectDB();

	app.listen(PORT, () => {
		console.log(`Server running on http://localhost:${PORT}`);
	});
}

start().catch((error) => {
	console.error("Failed to start server:", error.message);
	process.exit(1);
});
