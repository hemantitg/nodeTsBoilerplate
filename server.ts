import dotenv from 'dotenv';
dotenv.config();

import express, { Application } from 'express';
import connectDB from './config/db';
import orderRoutes from './routes/orderRoutes';
import dataRoutes from './routes/dataRoutes';
import { errorHandler } from './middleware/errorMiddleware';

const app: Application = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

app.use('/api/orders', orderRoutes);
app.use('/api/data', dataRoutes);

// Global Error Handler Middleware (must be registered last)
app.use(errorHandler);

const startServer = async (): Promise<void> => {
  try {
    // 1. Establish database connection before taking HTTP traffic
    await connectDB();

    // 2. Start listening on the port
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server due to database connection error:', error);
    process.exit(1);
  }
};

startServer();
