import { Worker } from 'bullmq';
import { db, connection } from './db.js';
new Worker('orders', (job) => db.query("UPDATE orders SET status='processed' WHERE id=$1", [job.data.id]), { connection });
