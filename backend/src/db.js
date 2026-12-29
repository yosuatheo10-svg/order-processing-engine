import pg from 'pg';
export const db = new pg.Pool({ connectionString: process.env.DATABASE_URL });
export const connection = { host: process.env.REDIS_HOST || 'redis', port: 6379 };
