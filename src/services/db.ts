import mongoose from 'mongoose';
import { getFallbackDB } from './dbFallback';

let cachedConnection: any = null;
export let isFallback = false;

export async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    if (!isFallback) {
      console.warn('MONGODB_URI is not set. Falling back to JSON database.');
      isFallback = true;
      getFallbackDB();
    }
    return null;
  }

  if (cachedConnection) {
    return cachedConnection;
  }

  try {
    // Set a low timeout so the server doesn't hang long if MongoDB is offline
    mongoose.set('strictQuery', true);
    cachedConnection = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500,
    });
    console.log('MongoDB connected successfully.');
    isFallback = false;
    return cachedConnection;
  } catch (error) {
    if (!isFallback) {
      console.warn('Could not connect to MongoDB. Falling back to JSON database. Error:', error);
      isFallback = true;
      getFallbackDB();
    }
    return null;
  }
}
export function getFallbackMode() {
  return isFallback || !process.env.MONGODB_URI;
}
