import { AppError } from '../../shared/errors/AppError.js';

const ALLOWED_BOOL_VALUES = new Set(['true', 'false']);

/**
 * Validates optional query parameters for the health endpoint.
 */
export const validateHealthQuery = (req, _res, next) => {
  const { verbose } = req.query;

  if (verbose !== undefined && !ALLOWED_BOOL_VALUES.has(String(verbose).toLowerCase())) {
    return next(
      new AppError(
        'Invalid query parameter: verbose must be "true" or "false".',
        400,
        'VALIDATION_ERROR'
      )
    );
  }

  return next();
};
