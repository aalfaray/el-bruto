import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { connectToMongoDB } from './db/mongodb.js';
import { createSessionMiddleware } from './middleware/session.js';
import authRoutes from './routes/auth.js';
import brutosRoutes from './routes/brutos.js';
import combatRoutes from './routes/combat.js';

const app = express();
app.use(cors());
app.use(express.json());

// Session middleware
app.use(createSessionMiddleware());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/brutos', brutosRoutes);
app.use('/api/combat', combatRoutes);

// Health check
app.get('/api/health', async (req, res) => {
  try {
    const { getDb } = await import('./db/mongodb.js');
    const db = getDb();
    await db.command({ ping: 1 });
    res.json({ status: 'ok', mode: 'mongodb' });
  } catch (err) {
    res.json({ status: 'ok', mode: 'mongodb', warning: 'ping failed' });
  }
});

const PORT = 3001;

connectToMongoDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Servidor El Bruto (MongoDB) corriendo en http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('Error conectando a MongoDB:', err);
  process.exit(1);
});