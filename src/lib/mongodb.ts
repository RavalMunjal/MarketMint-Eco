import mongoose, { type ClientSession } from "mongoose";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  supportsTransactions: boolean | null;
}

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = globalThis.mongooseCache ?? {
  conn: null,
  promise: null,
  supportsTransactions: null,
};

globalThis.mongooseCache = cached;

export async function connectToDatabase(): Promise<typeof mongoose> {
  if (cached.conn) {
    return cached.conn;
  }

  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error("Please define the MONGODB_URI environment variable.");
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(mongoUri, {
        bufferCommands: false,
      })
      .then((mongooseInstance) => mongooseInstance);
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}

async function checkSupportsTransactions(): Promise<boolean> {
  if (cached.supportsTransactions !== null) {
    return cached.supportsTransactions;
  }

  try {
    const db = mongoose.connection.db;
    if (!db) {
      return false;
    }
    const hello = await db.admin().command({ hello: 1 });
    cached.supportsTransactions = Boolean(hello.setName);
    return cached.supportsTransactions;
  } catch {
    cached.supportsTransactions = false;
    return false;
  }
}

// Runs with a MongoDB transaction on Atlas/replica sets, or safely falls back on local standalone MongoDB
export async function runInTransaction(
  work: (session: ClientSession | null) => Promise<void>
): Promise<void> {
  await connectToDatabase();
  const canTransact = await checkSupportsTransactions();

  if (!canTransact) {
    await work(null);
    return;
  }

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      await work(session);
    });
  } finally {
    await session.endSession();
  }
}
