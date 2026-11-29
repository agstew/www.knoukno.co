import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import adminRoutes from './routes/admin.js';
import questionRoutes from './routes/questions.js';
import scoreRoutes from './routes/scores.js';
import emailRoutes from './routes/email.js';
import billingRoutes from './routes/billing.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(
    cors({
      origin: process.env.CLIENT_ORIGIN?.split(',').map((o) => o.trim()) ?? 'http://localhost:5173',
    }),
  );
  // Saving a batch of answers can exceed the default body limit; this runs first, so the global parser skips it.
  app.use('/api/questions', express.json({ limit: '100kb' }));
  app.use(express.json({ limit: '10kb' }));

  app.get('/api/health', (req, res) => res.json({ ok: true }));
  app.use('/api/auth', authRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/questions', questionRoutes);
  app.use('/api/scores', scoreRoutes);
  app.use('/api/email', emailRoutes);
  app.use('/api/billing', billingRoutes);

  app.use((req, res) => res.status(404).json({ error: 'Not found' }));

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Invalid JSON' });
    }
    if (err.status && err.status < 500) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  });

  return app;
}
