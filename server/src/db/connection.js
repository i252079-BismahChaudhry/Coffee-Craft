// MongoDB connection (Mongoose). Database name: coffeecraft (ADR-002 Amendment 3).
import mongoose from 'mongoose';
import config from '../config/index.js';

export async function connectToDatabase() {
  if (!config.mongodbUri) {
    throw new Error('MONGODB_URI is not set. Copy server/.env.example to server/.env and fill it in.');
  }
  await mongoose.connect(config.mongodbUri, { dbName: config.databaseName });
}

export async function disconnectFromDatabase() {
  await mongoose.disconnect();
}
