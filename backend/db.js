import mongoose from "mongoose";

export async function connectDB() {
	const uri = process.env.MONGODB_URI;

	if (!uri) {
		throw new Error(
			"MONGODB_URI is not set. Add it to the .env file in the project root.",
		);
	}

	mongoose.connection.on("error", (error) => {
		console.error("MongoDB connection error:", error.message);
	});

	const connection = await mongoose.connect(uri);

	console.log(
		`MongoDB connected: ${connection.connection.host}/${connection.connection.name}`,
	);
}
