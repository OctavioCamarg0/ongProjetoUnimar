import { Router } from 'express';
import { pool } from '../db.js';
import { allowRoles } from '../middleware/auth.js';
import { asyncHandler, cleanText, isValidCpf, isValidEmail, normalizeCpf } from '../utils.js';

const router = Router();

router.get('/', asyncHandler(async (req, res) => {
  const search = `%${cleanText(req.query.search)}%`;
  const active = req.query.active;
  let sql = `SELECT id, name, cpf, email, phone, is_active, created_at
             FROM donors WHERE (name LIKE ? OR cpf LIKE ? OR COALESCE(email, '') LIKE ?)`;
  const params = [search, search, search];
  if (active === '1' || active === '0') { sql += ' AND is_active = ?'; params.push(Number(active)); }
  sql += ' ORDER BY name';
  const [rows] = await pool.execute(sql, params);
  res.json({ data: rows });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const [rows] = await pool.execute('SELECT id, name, cpf, email, phone, is_active, created_at FROM donors WHERE id = ?', [req.params.id]);
  if (!rows[0]) return res.status(404).json({ message: 'Doador não encontrado.' });
  res.json({ data: rows[0] });
}));

router.post('/', asyncHandler(async (req, res) => {
  const name = cleanText(req.body.name);
  const cpf = normalizeCpf(req.body.cpf);
  const email = cleanText(req.body.email).toLowerCase() || null;
  const phone = cleanText(req.body.phone) || null;
  if (name.length < 3) return res.status(400).json({ message: 'Informe o nome completo do doador.' });
  if (!isValidCpf(cpf)) return res.status(400).json({ message: 'CPF inválido. Confira os números digitados.' });
  if (email && !isValidEmail(email)) return res.status(400).json({ message: 'E-mail inválido.' });
  const [result] = await pool.execute(
    'INSERT INTO donors (name, cpf, email, phone) VALUES (?, ?, ?, ?)',
    [name, cpf, email, phone]
  );
  res.status(201).json({ message: 'Doador cadastrado com sucesso.', id: result.insertId });
}));

router.put('/:id', asyncHandler(async (req, res) => {
  const name = cleanText(req.body.name);
  const cpf = normalizeCpf(req.body.cpf);
  const email = cleanText(req.body.email).toLowerCase() || null;
  const phone = cleanText(req.body.phone) || null;
  if (name.length < 3 || !isValidCpf(cpf)) return res.status(400).json({ message: 'Informe um nome válido e um CPF válido.' });
  if (email && !isValidEmail(email)) return res.status(400).json({ message: 'E-mail inválido.' });
  const [result] = await pool.execute(
    'UPDATE donors SET name = ?, cpf = ?, email = ?, phone = ? WHERE id = ?',
    [name, cpf, email, phone, req.params.id]
  );
  if (!result.affectedRows) return res.status(404).json({ message: 'Doador não encontrado.' });
  res.json({ message: 'Doador atualizado com sucesso.' });
}));

router.patch('/:id/status', allowRoles('admin', 'gerente'), asyncHandler(async (req, res) => {
  const active = req.body.is_active ? 1 : 0;
  const [result] = await pool.execute('UPDATE donors SET is_active = ? WHERE id = ?', [active, req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ message: 'Doador não encontrado.' });
  res.json({ message: active ? 'Doador reativado.' : 'Doador inativado.' });
}));

export default router;
