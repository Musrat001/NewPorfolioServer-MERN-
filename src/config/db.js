import mongoose from 'mongoose';
import { env } from './env.js';

const READY_STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * Returns the current Mongoose connection status label and metadata.
 */
export const getDatabaseStatus = () => {
  const stateCode = mongoose.connection.readyState;
  return {
    status: READY_STATE_LABELS[stateCode] || 'unknown',
    readyState: stateCode,
    databaseName: mongoose.connection.name || null,
  };
};

/**
 * Connects to MongoDB using Mongoose with a bounded selection timeout.
 * Returns { connected: boolean, error?: string } so startup can handle
 * unavailable local databases gracefully in development.
 */
export const connectDatabase = async () => {
  try {
    await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 5000,
    });
    return { connected: true };
  } catch (error) {
    return {
      connected: false,
      error: error instanceof Error ? error.message : 'Unknown database connection error',
    };
  }
};

/**
 * Closes the active Mongoose connection cleanly.
 */
export const disconnectDatabase = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
};
