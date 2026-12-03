import mongoose, { Schema } from "mongoose";

export const ORDER_STATUSES = [
	"PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED",
	"REJECTED", "RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED",
] as const;

const orderSchema = new Schema(
	{
		orderNumber: { type: String, required: true, unique: true },
		user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
		items: [{
			product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
			name: { type: String, required: true },
			image: { type: String, default: "" },
			price: { type: Number, required: true },
			variant: { type: String, default: "" },
			quantity: { type: Number, required: true, min: 1 },
		}],
		shippingAddress: {
			fullName: { type: String, required: true },
			phone: { type: String, required: true },
			addressLine: { type: String, required: true },
			city: { type: String, required: true },
			state: { type: String, required: true },
			pincode: { type: String, required: true },
		},
		subtotal: { type: Number, required: true },
		shippingFee: { type: Number, required: true, default: 0 },
		total: { type: Number, required: true },
		paymentMethod: { type: String, enum: ["COD"], default: "COD" },
		status: { type: String, enum: ORDER_STATUSES, default: "PENDING", index: true },
		statusHistory: [{
			status: { type: String, enum: ORDER_STATUSES, required: true },
			changedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
			role: { type: String, enum: ["USER", "ADMIN"], required: true },
			note: { type: String, default: "" },
			changedAt: { type: Date, default: Date.now },
		}],
		deliveredAt: { type: Date },
	},
	{ timestamps: true },
);

const Order = mongoose.models.Order || mongoose.model("Order", orderSchema);
export default Order;
