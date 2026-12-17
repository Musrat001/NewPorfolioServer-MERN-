import { rateLimit } from 'express-rate-limit';
import { sendError } from '../utils/apiResponse.js';

export const createAuthRateLimiter = ({ windowMs = 15 * 60 * 1000, max = 30 } = {}) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
      sendError(res, {
        statusCode: 429,
        message: 'Too many authentication attempts. Please try again later.',
        code: 'RATE_LIMIT_EXCEEDED',
      });
    },
  });

export const authRateLimiter = createAuthRateLimiter();
