import { MongoClient } from 'mongodb';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/el_bruto';
const DB_NAME = 'el_bruto';

let client = null;
let db = null;

export async function connectToMongoDB() {
  if (db) return db;

  client = new MongoClient(MONGODB_URI);
  await client.connect();
  db = client.db(DB_NAME);

  console.log('✅ MongoDB connected:', DB_NAME);
  return db;
}

export function getDb() {
  if (!db) throw new Error('DB not initialized. Call connectToMongoDB first.');
  return db;
}

export async function closeMongoDB() {
  if (client) {
    await client.close();
    client = null;
    db = null;
    console.log('MongoDB disconnected');
  }
}