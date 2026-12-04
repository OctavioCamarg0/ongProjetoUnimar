import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { pool } from '../db.js';

dotenv.config();

const demoUsers = [
  { name: 'Voluntário de Demonstração', email: 'voluntario@exemplo.com', password: 'conectadoa123', role: 'voluntario' },
  { name: 'Gerente de Demonstração', email: 'gerente@exemplo.com', password: 'gerente123', role: 'gerente' }
];

try {
  for (const user of demoUsers) {
    const passwordHash = await bcrypt.hash(user.password, 10);
    await pool.execute(
      `INSERT INTO users (name, email, password_hash, role, is_active)
       VALUES (?, ?, ?, ?, 1)
       ON DUPLICATE KEY UPDATE name = VALUES(name), password_hash = VALUES(password_hash), role = VALUES(role), is_active = 1`,
      [user.name, user.email, passwordHash, user.role]
    );
    console.log(`Usuário de demonstração preparado: ${user.email} (${user.role})`);
  }
} catch (error) {
  console.error('Não foi possível criar os usuários de demonstração:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
