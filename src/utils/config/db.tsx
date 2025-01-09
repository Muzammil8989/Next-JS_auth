import { MongoClient, Db } from 'mongodb';

// Use environment variable types for better safety
const uri = process.env.MONGO_URI as string;

if (!uri) {
  throw new Error('Please add your Mongo URI to .env.local');
}

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

declare global {
  // Extend the NodeJS global object for MongoClient promise
  namespace NodeJS {
    interface Global {
      _mongoClientPromise?: Promise<MongoClient>;
    }
  }
}

// Ensure TypeScript knows that `_mongoClientPromise` exists on `global`
const globalWithMongoClientPromise = global as typeof global & {
  _mongoClientPromise?: Promise<MongoClient>;
};

// Initialize the MongoClient promise
if (process.env.NODE_ENV === 'development') {
  // Use a global variable to preserve MongoClient instance during development
  if (!globalWithMongoClientPromise._mongoClientPromise) {
    client = new MongoClient(uri);
    globalWithMongoClientPromise._mongoClientPromise = client.connect();
  }
  clientPromise = globalWithMongoClientPromise._mongoClientPromise;
} else {
  // Create a new MongoClient instance in production
  client = new MongoClient(uri);
  clientPromise = client.connect();
}

export async function connectToDatabase(): Promise<{ db: Db; client: MongoClient }> {
  const client = await clientPromise;
  const db = client.db(); // Optionally, specify a database name here, e.g., client.db('myDatabase')
  return { db, client };
}
