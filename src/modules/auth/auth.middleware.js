import mongoose from 'mongoose';
import { env } from '../../config/env.js';
import { AppError } from '../../shared/errors/AppError.js';
import { verifySessionToken } from './auth.service.js';
import { User } from './user.model.js';

/**
 * Verifies the HTTP-only session cookie, checks tokenVersion against MongoDB,
 * and attaches the sanitized user object to req.user.
 */
export const requireAuth = async (req, _res, next) => {
  try {
    const token = req.cookies?.[env.cookieName];
    if (!token) {
      return next(new AppError('Authentication required.', 401, 'UNAUTHORIZED'));
    }

    let payload;
    try {
      payload = verifySessionToken(token);
    } catch (err) {
      const isExpired = err?.name === 'TokenExpiredError';
      return next(
        new AppError(
          isExpired ? 'Session expired. Please sign in again.' : 'Invalid authentication session.',
          401,
          isExpired ? 'SESSION_EXPIRED' : 'UNAUTHORIZED'
        )
      );
    }

    if (mongoose.connection.readyState !== 1) {
      return next(new AppError('Database unavailable.', 503, 'DATABASE_UNAVAILABLE'));
    }

    const user = await User.findById(payload.sub);
    if (!user || (user.tokenVersion ?? 0) !== (payload.tokenVersion ?? 0)) {
      return next(new AppError('Session is no longer valid.', 401, 'UNAUTHORIZED'));
    }

    req.user = user.toSafeObject();
    return next();
  } catch (error) {
    return next(error);
  }
};
