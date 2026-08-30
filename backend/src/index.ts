import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import mongoose from 'mongoose';
import { env } from './config/env';
import router from './presentation/routes';
import { SocketServer } from './infrastructure/socket/socketServer';
import { errorHandler } from './infrastructure/web/middlewares';
import { seedGuidanceRules } from './seedGuidance';

const app = express();
const httpServer = createServer(app);

// 1. Middlewares
app.use(helmet());                       // Security headers
app.use(cors({ origin: env.CORS_ORIGIN }));
app.use(express.json());

// Auth rate limiter — 20 requests per 15 min per IP
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again in 15 minutes.' },
});

// 2. Register REST API Routes
app.use('/api/auth', authLimiter);       // Rate limit auth endpoints only
app.use('/api', router);

// 3. Fallback Health Endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'UP',
    database: mongoose.connection.readyState === 1 ? 'CONNECTED' : 'DISCONNECTED',
    timestamp: new Date(),
  });
});

// 4. Global Error Handling Middleware
app.use(errorHandler);

// 5. Connect to MongoDB (with in-memory fallback) and Start Server
const startServer = async () => {
  try {
    console.log('🔄 Connecting to MongoDB...');
    try {
      await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 2500 });
      console.log('✅ MongoDB connected successfully to ' + env.MONGODB_URI);
    } catch (dbErr) {
      console.warn('⚠️ Primary MongoDB connection failed. Launching in-memory MongoDB fallback...');
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create();
      const uri = mongod.getUri();
      await mongoose.connect(uri);
      console.log('✅ In-memory MongoDB started and connected successfully at ' + uri);
      await seedGuidanceRules();
    }

    // Initialize WebSockets
    SocketServer.init(httpServer);
    console.log('🔌 Socket.IO Server initialized.');

    httpServer.listen(env.PORT, '0.0.0.0', () => {
      console.log(`🚀 Maternalink Backend running in ${env.NODE_ENV} mode on port ${env.PORT}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

