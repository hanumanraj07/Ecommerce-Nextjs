import mongoose from "mongoose";

type MongooseCache = {
	conn: typeof mongoose | null;
	promise: Promise<typeof mongoose> | null;
};

declare global {
	// eslint-disable-next-line no-var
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

	const mongoUri = process.env.MONGODB_URI;
	if (!mongoUri) {
		throw new Error("Please define the MONGODB_URI environment variable");
	}

	if (!cached.promise) {
		cached.promise = mongoose.connect(mongoUri, {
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