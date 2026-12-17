import { getDatabaseStatus } from '../../config/db.js';
import { env } from '../../config/env.js';

/**
 * Builds the system health snapshot without coupling HTTP concerns.
 */
export const getSystemHealth = ({ verbose = false } = {}) => {
  const database = getDatabaseStatus();

  const snapshot = {
    status: database.status === 'connected' ? 'healthy' : 'degraded',
    service: 'devplatform-server',
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    database: {
      status: database.status,
      ...(verbose ? { readyState: database.readyState, name: database.databaseName } : {}),
    },
  };

  return snapshot;
};
