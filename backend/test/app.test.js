import { test, expect, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';

const db = { query: vi.fn().mockResolvedValue({ rows: [{ id: 1 }] }) };
const queue = { add: vi.fn() };
const app = createApp({ db, queue });

test('health dan metrics', async () => {
  expect((await request(app).get('/healthz/live')).status).toBe(200);
  expect((await request(app).get('/healthz/ready')).status).toBe(200);
  expect((await request(app).get('/metrics')).text).toContain('process_cpu');
});
test('order dibuat dan masuk antrean', async () => {
  const res = await request(app).post('/api/v1/orders').send({ product: 'Sepatu', quantity: 2 });
  expect(res.status).toBe(201);
  expect(queue.add).toHaveBeenCalled();
  expect((await request(app).get('/api/v1/orders')).status).toBe(200);
});
test('input salah dan database mati', async () => {
  expect((await request(app).post('/api/v1/orders').send({})).status).toBe(400);
  db.query.mockRejectedValueOnce(new Error('down'));
  expect((await request(app).get('/healthz/ready')).status).toBe(503);
});
