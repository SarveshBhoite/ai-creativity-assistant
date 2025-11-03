import { MongoClient, ServerApiVersion } from "mongodb";

const uri = process.env.MONGODB_URI || "";
const dbName = process.env.MONGODB_DB_NAME || "ai-creativity-assistant";

if (!uri) {
  throw new Error("❌ Please add your MongoDB URI to .env.local");
}

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

if (process.env.NODE_ENV === "development") {
  const globalWithMongo = global as typeof globalThis & {
    _mongoClientPromise?: Promise<MongoClient>;
  };

  if (!globalWithMongo._mongoClientPromise) {
    client = new MongoClient(uri, {
      serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
      },
    });

    globalWithMongo._mongoClientPromise = client.connect()
      .then((connectedClient) => {
        console.log("✅ MongoDB connected successfully!");
        return connectedClient;
      })
      .catch((err) => {
        console.error("❌ MongoDB connection failed:", err);
        throw err; // Ensure errors are not swallowed
      });
  }
  clientPromise = globalWithMongo._mongoClientPromise;
} else {
  client = new MongoClient(uri, {
    serverApi: {
      version: ServerApiVersion.v1,
      strict: true,
      deprecationErrors: true,
    },
  });

  clientPromise = client.connect()
    .then((connectedClient) => {
      console.log("✅ MongoDB connected successfully!");
      return connectedClient;
    })
    .catch((err) => {
      console.error("❌ MongoDB connection failed:", err);
      throw err; // Ensure errors are not swallowed
    });
}

export async function getDb() {
  const client = await clientPromise;

  if (!client) {
    throw new Error("❌ MongoDB Client is not initialized!");
  }

  return client.db(dbName);
}

export default clientPromise;
