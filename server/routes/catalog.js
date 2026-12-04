import { Router } from 'express';
import { pool } from '../db.js';
import { allowRoles } from '../middleware/auth.js';
import { asyncHandler, cleanText } from '../utils.js';

const router = Router();

router.get('/categories', asyncHandler(async (_req, res) => {
  const [rows] = await pool.execute('SELECT id, name, description FROM categories WHERE is_active = 1 ORDER BY name');
  res.json({ data: rows });
}));

router.post('/categories', allowRoles('admin', 'gerente'), asyncHandler(async (req, res) => {
  const name = cleanText(req.body.name);
  const description = cleanText(req.body.description) || null;
  if (name.length < 2) return res.status(400).json({ message: 'Informe o nome da categoria.' });
  const [result] = await pool.execute('INSERT INTO categories (name, description) VALUES (?, ?)', [name, description]);
  res.status(201).json({ message: 'Categoria cadastrada.', id: result.insertId });
}));

router.get('/items', asyncHandler(async (req, res) => {
  const search = `%${cleanText(req.query.search)}%`;
  const [rows] = await pool.execute(
    `SELECT i.id, i.name, i.unit, i.category_id, c.name AS category_name, i.is_active
     FROM items i LEFT JOIN categories c ON c.id = i.category_id
     WHERE i.is_active = 1 AND (i.name LIKE ? OR COALESCE(c.name, '') LIKE ?)
     ORDER BY i.name`, [search, search]
  );
  res.json({ data: rows });
}));

router.post('/items', allowRoles('admin', 'gerente'), asyncHandler(async (req, res) => {
  const name = cleanText(req.body.name);
  const unit = cleanText(req.body.unit) || 'unidade';
  const categoryId = req.body.category_id ? Number(req.body.category_id) : null;
  if (name.length < 2) return res.status(400).json({ message: 'Informe o nome do item.' });
  if (categoryId && !Number.isInteger(categoryId)) return res.status(400).json({ message: 'Categoria inválida.' });
  const [result] = await pool.execute('INSERT INTO items (name, unit, category_id) VALUES (?, ?, ?)', [name, unit, categoryId]);
  res.status(201).json({ message: 'Item cadastrado.', id: result.insertId });
}));

router.patch('/items/:id/status', allowRoles('admin', 'gerente'), asyncHandler(async (req, res) => {
  const active = req.body.is_active ? 1 : 0;
  const [result] = await pool.execute('UPDATE items SET is_active = ? WHERE id = ?', [active, req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ message: 'Item não encontrado.' });
  res.json({ message: active ? 'Item reativado.' : 'Item inativado.' });
}));

export default router;
