import { Router } from 'express';
import { pool } from '../db.js';
import { asyncHandler } from '../utils.js';

const router = Router();
router.get('/summary', asyncHandler(async (_req, res) => {
  const [[donors]] = await pool.execute('SELECT COUNT(*) AS total, SUM(is_active = 1) AS active FROM donors');
  const [[items]] = await pool.execute('SELECT COUNT(*) AS total FROM items WHERE is_active = 1');
  const [[donations]] = await pool.execute(
    `SELECT COUNT(*) AS total,
            SUM(status = 'registrada') AS registered,
            SUM(status = 'concluida') AS completed,
            SUM(status = 'cancelada') AS cancelled
     FROM donations`
  );
  const [[quantities]] = await pool.execute('SELECT COALESCE(SUM(quantity), 0) AS total_items FROM donation_items');
  res.json({ data: { donors, items, donations, total_items: quantities.total_items } });
}));
export default router;
