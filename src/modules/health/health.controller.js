import { sendSuccess } from '../../shared/utils/apiResponse.js';
import { getSystemHealth } from './health.service.js';

/**
 * Handles GET /api/v1/health requests.
 */
export const getHealth = (req, res, next) => {
  try {
    const verbose = String(req.query.verbose).toLowerCase() === 'true';
    const health = getSystemHealth({ verbose });

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Service health retrieved successfully',
      data: health,
    });
  } catch (error) {
    return next(error);
  }
};
