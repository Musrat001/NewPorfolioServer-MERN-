import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { env, validateEnv } from './config/env.js';

const startServer = async () => {
  validateEnv();

  const dbResult = await connectDatabase();
  if (dbResult.connected) {
    console.info('[db] Connected to MongoDB');
  } else {
    console.warn(`[db] MongoDB unavailable at startup: ${dbResult.error}`);
  }

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.info(`[server] Listening on http://localhost:${env.port} (${env.nodeEnv})`);
  });

  const shutdown = async (signal) => {
    console.info(`[server] Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
};

startServer().catch((error) => {
  console.error('[server] Fatal startup error:', error);
  process.exit(1);
});
