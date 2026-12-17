import { env } from '../../config/env.js';
import { AppError } from '../errors/AppError.js';
import { sendError } from '../utils/apiResponse.js';

export const notFoundHandler = (req, _res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404, 'ROUTE_NOT_FOUND'));
};

export const errorHandler = (err, _req, res, _next) => {
  const isOperational = err instanceof AppError && err.isOperational;
  const statusCode = isOperational ? err.statusCode : 500;
  const code = isOperational ? err.code : 'INTERNAL_ERROR';
  const message = isOperational ? err.message : 'An unexpected error occurred';

  const details =
    isOperational && err.details
      ? err.details
      : env.nodeEnv === 'development' && !isOperational
        ? { stack: err.stack }
        : null;

  return sendError(res, {
    statusCode,
    message,
    code,
    details,
  });
};
