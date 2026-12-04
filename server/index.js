import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { pool } from './db.js';
import { authenticate } from './middleware/auth.js';
import authRoutes from './routes/auth.js';
import donorRoutes from './routes/donors.js';
import catalogRoutes from './routes/catalog.js';
import donationRoutes from './routes/donations.js';
import reportRoutes from './routes/reports.js';

dotenv.config();
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 24) {
  console.error('Configure JWT_SECRET no arquivo .env com pelo menos 24 caracteres.');
  process.exit(1);
}

const app = express();
const PORT = Number(process.env.PORT || 3000);
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected', timestamp: new Date().toISOString() });
  } catch {
    res.status(503).json({ status: 'error', database: 'disconnected', timestamp: new Date().toISOString() });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api', authenticate);
app.use('/api/donors', donorRoutes);
app.use('/api', catalogRoutes);
app.use('/api/donations', donationRoutes);
app.use('/api/reports', reportRoutes);

app.use((req, res) => res.status(404).json({ message: `Rota não encontrada: ${req.method} ${req.path}` }));
app.use((error, _req, res, _next) => {
  console.error(error);
  if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Já existe um registro com esses dados.' });
  if (error.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ message: 'O registro relacionado não existe.' });
  res.status(500).json({ message: 'Ocorreu um erro interno. Confira a API e o banco de dados.' });
});

app.listen(PORT, () => console.log(`API executando em http://localhost:${PORT}`));
