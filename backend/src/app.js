import express from 'express';
import client from 'prom-client';
import { Worker } from 'node:worker_threads';

export function createApp({ db, queue }) {
  const app = express();
  app.use(express.json());
  const registry = new client.Registry();
  client.collectDefaultMetrics({ register: registry });
  const requests = new client.Counter({ name: 'http_requests_total', help: 'Total request',
    labelNames: ['method', 'status'], registers: [registry] });
  app.use((req, res, next) => {
    res.on('finish', () => requests.inc({ method: req.method, status: res.statusCode }));
    next();
  });
  const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);

  app.get('/healthz/live', (req, res) => res.json({ status: 'ok', version: '1.1.0' }));
  app.get('/healthz/ready', async (req, res) => {
    try { await db.query('SELECT 1'); res.json({ status: 'ready' }); }
    catch { res.status(503).json({ status: 'not-ready' }); }
  });
  app.get('/metrics', wrap(async (req, res) => {
    res.type(registry.contentType).send(await registry.metrics());
  }));
  app.get('/api/v1/orders', wrap(async (req, res) => {
    const { rows } = await db.query('SELECT * FROM orders ORDER BY id DESC LIMIT 20');
    res.json(rows);
  }));
  app.post('/api/v1/orders', wrap(async (req, res) => {
    const { product, quantity } = req.body ?? {};
    if (typeof product !== 'string' || !product || !Number.isInteger(quantity) || quantity < 1 || quantity > 1000)
      return res.status(400).json({ error: 'product dan quantity (1-1000) wajib diisi' });
    const { rows } = await db.query(
      'INSERT INTO orders (product, quantity) VALUES ($1, $2) RETURNING *', [product, quantity]);
    await queue.add('process', { id: rows[0].id }, { removeOnComplete: true });
    res.status(201).json(rows[0]);
  }));
  // Stres CPU di thread terpisah agar /metrics tetap bisa di-scrape
  let busy = false;
  app.post('/api/v1/diagnostics/cpu-stress', (req, res) => {
    if (busy) return res.status(409).json({ error: 'stres masih berjalan' });
    busy = true;
    new Worker('const end = Date.now() + 60000; while (Date.now() < end) {}', { eval: true })
      .on('exit', () => { busy = false; });
    res.status(202).json({ status: 'started', seconds: 60 });
  });
  app.use((err, req, res, next) => { console.error(err.message); res.status(500).json({ error: 'internal error' }); });
  return app;
}
