import mongoose from 'mongoose';

const connectDB = async (): Promise<void> => {
  const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/orderDB';

  // Handle post-connection events (ideal for long-running production environments)
  mongoose.connection.on('connected', () => {
    console.log(`MongoDB Connected: ${mongoose.connection.host}`);
  });

  mongoose.connection.on('error', (err) => {
    console.error(`MongoDB connection error: ${err}`);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB connection disconnected. Mongoose will attempt to reconnect.');
  });

  // Perform initial connection
  await mongoose.connect(mongoURI);
};

export default connectDB;
