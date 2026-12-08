import "dotenv/config";
import crypto from "node:crypto";
import mongoose from "mongoose";

if (!process.env.MONGODB_URI) {
  throw new Error("MONGODB_URI is required");
}

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  passwordHash: { type: String },
  role: { type: String, enum: ["USER", "ADMIN"], default: "USER" },
  image: { type: String, default: "" },
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model("User", userSchema);

function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const derived = crypto.scryptSync(password, salt, 64);
  return `scrypt$${salt.toString("base64")}$${derived.toString("base64")}`;
}

try {
  await mongoose.connect(process.env.MONGODB_URI);
  const email = (process.env.SEED_ADMIN_EMAIL || "admin@wholemart.local").toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD || "Admin@123";
  await User.findOneAndUpdate(
    { email },
    {
      name: "WholeMart Admin",
      email,
      passwordHash: hashPassword(password),
      role: "ADMIN",
    },
    { upsert: true, new: true, runValidators: true },
  );
  console.log(`Admin account ready for ${email}`);
} finally {
  await mongoose.disconnect();
}
