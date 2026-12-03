import mongoose, { Schema } from "mongoose";

const cartSchema = new Schema(
	{
		user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
		items: [
			{
				product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
				variant: { type: String, default: "" },
				quantity: { type: Number, required: true, min: 1 },
			},
		],
	},
	{ timestamps: true },
);

const Cart = mongoose.models.Cart || mongoose.model("Cart", cartSchema);
export default Cart;
