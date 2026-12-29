import { Queue } from 'bullmq';
import { createApp } from './app.js';
import { db, connection } from './db.js';
createApp({ db, queue: new Queue('orders', { connection }) }).listen(3000, () => console.log('API :3000'));
