import dotenv from 'dotenv';

dotenv.config();

const parsePort = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed <= 0 || parsed > 65535) {
    return fallback;
  }
  return parsed;
};

const parseAllowedOrigins = (value) =>
  (value || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parsePort(process.env.PORT, 5000),
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/devplatform',
  clientUrls: parseAllowedOrigins(process.env.CLIENT_URL),
  jwtSecret: process.env.JWT_SECRET || 'devplatform-local-dev-secret-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieName: process.env.COOKIE_NAME || 'dp_session',
  csrfCookieName: process.env.CSRF_COOKIE_NAME || 'dp_csrf',
};

export const validateEnv = () => {
  if (!env.mongodbUri) {
    throw new Error('MONGODB_URI environment variable is required.');
  }

  if (
    env.nodeEnv === 'production' &&
    (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)
  ) {
    throw new Error('JWT_SECRET must be set to at least 32 characters in production.');
  }
};
