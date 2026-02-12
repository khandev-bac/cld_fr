import type { Config } from 'drizzle-kit';
import { config } from './src/config/env';

// Config for `drizzle-kit push:pg` / `generate:pg`
export default {
  schema: './src/db/schema/index.ts',
  out: './drizzle',
  driver: 'pg',
  dbCredentials: {
    connectionString: config.database.url,
  },
} satisfies Config;
