import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../db.js';
import { authenticate } from '../middleware/auth.js';
import { asyncHandler, cleanText, isValidEmail } from '../utils.js';

const router = Router();

router.post('/login', asyncHandler(async (req, res) => {
  const email = cleanText(req.body.email).toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  if (!isValidEmail(email) || !password) {
    return res.status(400).json({ message: 'Informe um e-mail válido e a senha.' });
  }

  const [rows] = await pool.execute(
    'SELECT id, name, email, password_hash, role, is_active FROM users WHERE email = ? LIMIT 1',
    [email]
  );
  const user = rows[0];
  if (!user || !user.is_active || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ message: 'E-mail ou senha inválidos.' });
  }

  const token = jwt.sign(
    { sub: user.id, name: user.name, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );

  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
}));

router.get('/me', authenticate, asyncHandler(async (req, res) => {
  const [rows] = await pool.execute(
    'SELECT id, name, email, role FROM users WHERE id = ? AND is_active = 1 LIMIT 1',
    [req.user.sub]
  );
  if (!rows[0]) return res.status(401).json({ message: 'Usuário não encontrado ou inativo.' });
  res.json({ user: rows[0] });
}));

export default router;
