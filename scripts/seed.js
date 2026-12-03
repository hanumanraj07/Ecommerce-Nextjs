import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import mongoose from "mongoose";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is required");

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, default: "" },
  price: { type: Number, required: true },
  stock: { type: Number, default: 0 },
  category: { type: String, required: true },
  subCategory: { type: String, default: "" },
  brand: { type: String, default: "" },
  images: [{ type: String }],
  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  passwordHash: { type: String },
  role: { type: String, enum: ["USER", "ADMIN"], default: "USER" },
  image: { type: String, default: "" },
}, { timestamps: true });

const Product = mongoose.models.Product || mongoose.model("Product", productSchema);
const User = mongoose.models.User || mongoose.model("User", userSchema);

function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const derived = crypto.scryptSync(password, salt, 64);
  return `scrypt$${salt.toString("base64")}$${derived.toString("base64")}`;
}

async function seed() {
  await mongoose.connect(uri);
  const source = JSON.parse(fs.readFileSync(path.join(process.cwd(), "backend", "products.json"), "utf8"));
  await Product.deleteMany({});
  const products = source.slice(0, 120).map((item, index) => ({
    name: String(item.name || item.title || `Product ${index + 1}`),
    description: String(item.description || ""),
    price: typeof item.price === "number" ? item.price : 19.99 + (index % 20),
    stock: typeof item.stock === "number" ? item.stock : 25,
    category: String(item.category || "General"),
    subCategory: String(item.subcategory || item.subCategory || ""),
    brand: String(item.brand || "WholeMart"),
    images: [String(item.image || item.images?.[0] || "/image.png")],
    rating: typeof item.rating === "object" ? Number(item.rating.rate || 0) : Number(item.rating || 0),
    numReviews: typeof item.rating === "object" ? Number(item.rating.count || 0) : Number(item.reviewCount || 0),
    isActive: item.isActive !== false,
  }));
  await Product.insertMany(products);

  const email = (process.env.SEED_ADMIN_EMAIL || "admin@wholemart.local").toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD || "Admin@123";
  await User.findOneAndUpdate(
    { email },
    { name: "WholeMart Admin", email, passwordHash: hashPassword(password), role: "ADMIN" },
    { upsert: true, new: true },
  );
  console.log(`Seeded ${products.length} products`);
  console.log(`Admin login: ${email} / ${password}`);
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error("Seed failed:", error.message);
  await mongoose.disconnect();
  process.exit(1);
});
