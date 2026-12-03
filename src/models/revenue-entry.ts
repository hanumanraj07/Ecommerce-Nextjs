import mongoose, { Schema } from "mongoose";

const revenueSchema = new Schema({
	order: { type: Schema.Types.ObjectId, ref: "Order", required: true },
	type: { type: String, enum: ["SALE", "REFUND"], required: true },
	amount: { type: Number, required: true },
	createdAt: { type: Date, default: Date.now, index: true },
});

const RevenueEntry =
	mongoose.models.RevenueEntry || mongoose.model("RevenueEntry", revenueSchema);
export default RevenueEntry;
