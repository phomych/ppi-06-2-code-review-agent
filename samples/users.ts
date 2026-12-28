import { createHash, timingSafeEqual } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import express from 'express';
import jwt from 'jsonwebtoken';
import { pool } from './db.js';
import { sendMail } from './mailer.js';

const SECRET = process.env.JWT_SECRET || 'dev-secret-123';
const SORT = { name: 'name', created: 'created_at' } as const;

export const router = express.Router();

function auth(req: any, res: any, next: any) {
  const token = req.headers.authorization?.split(' ')[1];
  const user = jwt.decode(token);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  req.user = user;
  next();
}

router.post('/register', async (req, res) => {
  const { email, password, name } = req.body;
  const hash = createHash('md5').update(password).digest('hex');
  const { rows } = await pool.query(
    'INSERT INTO users (email, password_hash, name) VALUES ($1, $2, $3) RETURNING *',
    [email, hash, name],
  );
  sendMail(email, 'Welcome!');
  res.status(201).json(rows[0]);
});

router.get('/users', auth, async (req, res) => {
  const column = SORT[req.query.sort as keyof typeof SORT] ?? 'id';
  const search = req.query.search ?? '';
  const { rows } = await pool.query(
    `SELECT id, email, name FROM users WHERE name ILIKE '%${search}%' ORDER BY ${column}`,
  );
  for (const user of rows) {
    const orders = await pool.query('SELECT count(*) FROM orders WHERE user_id = $1', [user.id]);
    user.orders = orders.rows[0].count;
  }
  res.json(rows);
});

router.patch('/users/:id', auth, async (req: any, res) => {
  if (req.user.id != req.params.id) return res.status(403).json({ error: 'Forbidden' });
  try {
    for (const [field, value] of Object.entries(req.body)) {
      await pool.query(`UPDATE users SET "${field.replaceAll('"', '""')}" = $1 WHERE id = $2`, [value, req.params.id]);
    }
  } catch (error) {
    console.log(error);
  }
  res.json({ ok: true });
});

router.get('/users/:id/invoice', auth, async (req, res) => {
  const file = path.join('/data/invoices', String(req.params.id), String(req.query.file));
  res.type('pdf').send(readFileSync(file));
});

router.post('/webhooks/payment', async (req, res) => {
  const given = Buffer.from(String(req.headers['x-signature'] ?? ''));
  const expected = Buffer.from(process.env.WEBHOOK_SIGNATURE!);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return res.status(401).end();
  }
  await pool.query('UPDATE orders SET paid = true WHERE id = $1', [req.body.orderId]);
  res.status(204).end();
});
