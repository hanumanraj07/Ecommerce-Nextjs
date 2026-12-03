import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import { connectDB } from "./db.js";
import { Product } from "./models/Product.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const products = JSON.parse(
	fs.readFileSync(path.join(__dirname, "products.json"), "utf-8"),
);

async function seed() {
	await connectDB();

	await Product.deleteMany({});
	console.log("Cleared the products collection");

	const batchSize = 500;

	for (let index = 0; index < products.length; index += batchSize) {
		const batch = products.slice(index, index + batchSize);
		await Product.insertMany(batch, { ordered: false });

		const inserted = Math.min(index + batchSize, products.length);
		console.log(`Inserted ${inserted} / ${products.length}`);
	}

	console.log("Seed complete");
	await mongoose.disconnect();
}

seed().catch(async (error) => {
	console.error("Seed failed:", error.message);
	await mongoose.disconnect();
	process.exit(1);
});
