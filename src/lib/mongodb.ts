import mongoose from "mongoose";

type MongooseCache = {
	conn: typeof mongoose | null;
	promise: Promise<typeof mongoose> | null;
};

declare global {
	var mongooseCache: MongooseCache | undefined;
}

const cached = global.mongooseCache ?? {
	conn: null,
	promise: null,
};

global.mongooseCache = cached;

export async function connectToDatabase() {
	if (cached.conn) {
		return cached.conn;
	}

	const uri = process.env.MONGODB_URI;
	if (!uri) {
		throw new Error(
			"MONGODB_URI is not set. Add it to the .env file in the project root.",
		);
	}

	if (!cached.promise) {
		cached.promise = mongoose.connect(uri, {
			bufferCommands: false,
		});
	}

	try {
		cached.conn = await cached.promise;
	} catch (error) {
		cached.promise = null;
		throw error;
	}

	return cached.conn;
}
