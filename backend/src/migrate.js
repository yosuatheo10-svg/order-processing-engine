import { db } from './db.js';
await db.query(`CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY, product TEXT NOT NULL, quantity INT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending', created_at TIMESTAMPTZ DEFAULT now())`);
await db.end();
