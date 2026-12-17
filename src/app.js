import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import authRoutes from './modules/auth/auth.routes.js';
import contactRoutes from './modules/contact/contact.routes.js';
import healthRoutes from './modules/health/health.routes.js';
import { errorHandler, notFoundHandler } from './shared/middleware/errorHandler.js';
import { sendSuccess } from './shared/utils/apiResponse.js';

/**
 * Creates and configures the Express application instance.
 */
export const createApp = () => {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || env.clientUrls.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error('Origin not allowed by CORS'));
      },
      credentials: true,
    })
  );
  app.use(cookieParser());
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/v1', (_req, res) => {
    sendSuccess(res, {
      message: 'Developer Platform API v1',
      data: {
        version: '1.0.0',
        endpoints: ['/api/v1/health', '/api/v1/contact', '/api/v1/auth'],
      },
    });
  });

  app.use('/api/v1/health', healthRoutes);
  app.use('/api/v1/contact', contactRoutes);
  app.use('/api/v1/auth', authRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
