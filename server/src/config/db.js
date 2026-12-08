import mongoose from 'mongoose';

/**
 * Establishes a MongoDB connection using Mongoose.
 * @param {string} mongoUri - MongoDB connection string.
 */
export async function connectDB(mongoUri) {
  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in environment variables.');
  }

  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(mongoUri);
  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
}
