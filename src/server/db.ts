/**
 * MongoDB Connection Manager
 * Handles connection to MongoDB Atlas
 */

import { MongoClient, Db } from "mongodb";

let client: MongoClient | null = null;
let db: Db | null = null;

export async function connectToDatabase(): Promise<Db> {
  if (db) return db;

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is not set");
  }

  console.log("🔌 Connecting to MongoDB Atlas...");
  
  client = new MongoClient(uri);
  await client.connect();
  
  db = client.db("hunger-games");
  
  console.log("✅ Connected to MongoDB Atlas!");
  
  // Create indexes for performance
  await db.collection("messages").createIndex({ day: -1, timestamp: -1 });
  await db.collection("agents").createIndex({ status: 1 });
  
  return db;
}

export function getDb(): Db {
  if (!db) {
    throw new Error("Database not connected. Call connectToDatabase() first.");
  }
  return db;
}

export async function closeConnection(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    db = null;
    console.log("🔌 MongoDB connection closed");
  }
}

