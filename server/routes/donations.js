import { Router } from 'express';
import { pool } from '../db.js';
import { allowRoles } from '../middleware/auth.js';
import { asyncHandler, cleanText } from '../utils.js';

const router = Router();

router.get('/', asyncHandler(async (req, res) => {
  const [rows] = await pool.execute(
    `SELECT d.id, d.donation_date, d.status, d.notes, d.created_at,
            donor.id AS donor_id, donor.name AS donor_name,
            COUNT(di.id) AS item_count,
            COALESCE(SUM(di.quantity), 0) AS total_quantity
     FROM donations d
     JOIN donors donor ON donor.id = d.donor_id
     LEFT JOIN donation_items di ON di.donation_id = d.id
     GROUP BY d.id, donor.id, donor.name
     ORDER BY d.donation_date DESC, d.id DESC`
  );
  res.json({ data: rows });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const [donations] = await pool.execute(
    `SELECT d.id, d.donation_date, d.status, d.notes, donor.name AS donor_name
     FROM donations d JOIN donors donor ON donor.id = d.donor_id WHERE d.id = ?`, [req.params.id]
  );
  if (!donations[0]) return res.status(404).json({ message: 'Doação não encontrada.' });
  const [items] = await pool.execute(
    `SELECT i.id, i.name, i.unit, di.quantity
     FROM donation_items di JOIN items i ON i.id = di.item_id WHERE di.donation_id = ? ORDER BY i.name`, [req.params.id]
  );
  res.json({ data: { ...donations[0], items } });
}));

router.post('/', asyncHandler(async (req, res) => {
  const donorId = Number(req.body.donor_id);
  const donationDate = cleanText(req.body.donation_date);
  const notes = cleanText(req.body.notes) || null;
  const items = Array.isArray(req.body.items) ? req.body.items : [];
  if (!Number.isInteger(donorId) || !/^\d{4}-\d{2}-\d{2}$/.test(donationDate)) {
    return res.status(400).json({ message: 'Selecione um doador e informe uma data válida.' });
  }
  if (!items.length) return res.status(400).json({ message: 'Adicione pelo menos um item à doação.' });
  const normalizedItems = items.map(item => ({ id: Number(item.item_id), quantity: Number(item.quantity) }));
  if (normalizedItems.some(item => !Number.isInteger(item.id) || !Number.isFinite(item.quantity) || item.quantity <= 0)) {
    return res.status(400).json({ message: 'Confira os itens e informe quantidades maiores que zero.' });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [donors] = await connection.execute('SELECT id FROM donors WHERE id = ? AND is_active = 1', [donorId]);
    if (!donors[0]) {
      await connection.rollback();
      return res.status(400).json({ message: 'Doador não encontrado ou inativo.' });
    }
    const [result] = await connection.execute(
      'INSERT INTO donations (donor_id, donation_date, notes, created_by) VALUES (?, ?, ?, ?)',
      [donorId, donationDate, notes, req.user.sub]
    );
    for (const item of normalizedItems) {
      const [available] = await connection.execute('SELECT id FROM items WHERE id = ? AND is_active = 1', [item.id]);
      if (!available[0]) throw new Error(`O item ${item.id} não existe ou está inativo.`);
      await connection.execute(
        'INSERT INTO donation_items (donation_id, item_id, quantity) VALUES (?, ?, ?)',
        [result.insertId, item.id, item.quantity]
      );
    }
    await connection.commit();
    res.status(201).json({ message: 'Doação registrada com sucesso.', id: result.insertId });
  } catch (error) {
    await connection.rollback();
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'O mesmo item foi adicionado mais de uma vez.' });
    if (error.message.startsWith('O item ')) return res.status(400).json({ message: error.message });
    throw error;
  } finally {
    connection.release();
  }
}));

router.patch('/:id/status', allowRoles('admin', 'gerente'), asyncHandler(async (req, res) => {
  const allowed = ['registrada', 'concluida', 'cancelada'];
  const status = cleanText(req.body.status);
  if (!allowed.includes(status)) return res.status(400).json({ message: 'Status inválido.' });
  const [result] = await pool.execute('UPDATE donations SET status = ? WHERE id = ?', [status, req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ message: 'Doação não encontrada.' });
  res.json({ message: 'Status da doação atualizado.' });
}));

export default router;
