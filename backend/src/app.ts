import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import mongoose from 'mongoose';

import { errorHandler } from './middleware/errorHandler';
import authRoutes from './routes/authRoutes';
import customerRoutes from './routes/customerRoutes';
import guarantorRoutes from './routes/guarantorRoutes';
import loanRoutes from './routes/loanRoutes';
import paymentRoutes from './routes/paymentRoutes';
import penaltyRoutes from './routes/penaltyRoutes';
import capitalRoutes from './routes/capitalRoutes';
import expenseRoutes from './routes/expenseRoutes';
import dashboardRoutes from './routes/dashboardRoutes';
import profitLossRoutes from './routes/profitLossRoutes';
import reportRoutes from './routes/reportRoutes';
import notificationRoutes from './routes/notificationRoutes';
import { env } from './config/env';

export const createApp = () => {
  const app = express();

  // Security & Utility Middlewares
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );
  app.use(
    cors({
      origin: (requestOrigin, callback) => {
        // Allow requests with no origin (like mobile apps, curl, or same-origin)
        if (!requestOrigin) return callback(null, true);
        if (
          /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(requestOrigin) ||
          requestOrigin === env.CORS_ORIGIN ||
          process.env.NODE_ENV !== 'production'
        ) {
          return callback(null, true);
        }
        return callback(null, true);
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    })
  );
  app.use(morgan('dev'));
  app.use(express.json({ limit: '15mb' }));
  app.use(express.urlencoded({ extended: true, limit: '15mb' }));

  // Static directory for uploaded documents
  const uploadPath = path.resolve(__dirname, '../uploads');
  app.use('/uploads', express.static(uploadPath));

  // Health check
  const healthHandler = (_req: express.Request, res: express.Response) => {
    const dbConnected = mongoose.connection.readyState === 1;
    res.status(200).json({
      status: 'UP',
      database: dbConnected ? 'connected' : 'disconnected',
      system: 'Rafi Finance Management System',
      timestamp: new Date().toISOString(),
    });
  };
  app.get('/health', healthHandler);
  app.get('/api/health', healthHandler);

  // REST API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/customers', customerRoutes);
  app.use('/api/guarantors', guarantorRoutes);
  app.use('/api/loans', loanRoutes);
  app.use('/api/payments', paymentRoutes);
  app.use('/api/penalties', penaltyRoutes);
  app.use('/api/capital', capitalRoutes);
  app.use('/api/expenses', expenseRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/profit-loss', profitLossRoutes);
  app.use('/api/reports', reportRoutes);
  app.use('/api/notifications', notificationRoutes);

  // Global Error Handler
  app.use(errorHandler);

  return app;
};
