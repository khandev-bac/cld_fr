import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { config } from '../config/env';
import * as schema from './schema';
import { logger } from '../utils/logger';

// Production-ready connection pool configuration
const connectionString = config.database.url;

const client = postgres(connectionString, {
  max: 20, // Maximum number of connections in the pool
  idle_timeout: 20, // Close idle connections after 20 seconds
  connect_timeout: 10, // Connection timeout in seconds
  ssl: config.nodeEnv === 'production' ? { rejectUnauthorized: false } : false,
  prepare: false, // Disable prepared statements for better performance with connection pooling
  transform: {
    undefined: null, // Transform undefined to null for PostgreSQL compatibility
  },
});

// Note: postgres-js isn't an EventEmitter; handle errors at call sites
// and via the global handlers in `src/index.ts`.

// Create Drizzle instance
export const db = drizzle(client, { schema });

// Export client for migrations and direct queries if needed
export { client };

// Graceful shutdown
process.on('SIGINT', async () => {
  logger.info('Closing database connections...');
  await client.end();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  logger.info('Closing database connections...');
  await client.end();
  process.exit(0);
});
