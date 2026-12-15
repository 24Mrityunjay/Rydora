import mongoose from 'mongoose';
import { env } from './env';

export async function connectDB(): Promise<void> {
  try {
    mongoose.connection.on('connected', () => {
      console.log('MongoDB connected');
    });

    await mongoose.connect(env.MONGO_URI);
  } catch (error) {
    console.error('Error connecting to DB:', error);
    process.exit(1);
  }
}