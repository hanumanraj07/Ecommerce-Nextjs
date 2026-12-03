import mongoose, { Schema } from "mongoose";

const variantSchema = new Schema(
	{ name: { type: String, required: true }, value: { type: String, required: true } },
	{ _id: false },
);

const productSchema = new Schema(
	{
		name: { type: String, required: true, trim: true },
		description: { type: String, required: true, default: "" },
		price: { type: Number, required: true, min: 0 },
		stock: { type: Number, required: true, min: 0, default: 0 },
		category: { type: String, required: true, index: true },
		subCategory: { type: String, default: "" },
		brand: { type: String, default: "" },
		images: [{ type: String }],
		variants: [variantSchema],
		rating: { type: Number, default: 0, min: 0, max: 5 },
		numReviews: { type: Number, default: 0 },
		isActive: { type: Boolean, default: true },
	},
	{ timestamps: true },
);

productSchema.index({ name: "text", category: "text", brand: "text" });

const Product =
	mongoose.models.Product || mongoose.model("Product", productSchema);

export default Product;
