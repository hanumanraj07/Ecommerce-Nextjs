import mongoose, { Schema } from "mongoose";

const userSchema = new Schema(
	{
		name: {
			type: String,
			required: true,
			trim: true,
			maxLength: 80,
		},
		email: {
			type: String,
			required: true,
			unique: true,
			lowercase: true,
			trim: true,
			maxLength: 254,
		},
		passwordHash: {
			type: String,
			required: false,
			select: false,
		},
		image: { type: String, trim: true, default: "" },
		role: {
			type: String,
			enum: ["USER", "ADMIN"],
			default: "USER",
			required: true,
		},
	},
	{ timestamps: true },
);

const User = mongoose.models.User || mongoose.model("User", userSchema);

export default User;
