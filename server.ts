import express from 'express';
import path from 'path';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { routes } from './server/routes';

// Load environmental parameters
dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Basic CORS configuration and body parsing
  app.use(cors());
  app.use(express.json({ limit: '12mb' }));
  app.use(express.urlencoded({ extended: true, limit: '12mb' }));

  // Bind routes under /api
  app.use('/api', routes);

  // Health-check API endpoint
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', serverTime: new Date().toISOString() });
  });

  // Serve Vite in dev mode or compiled dist in production mode
  if (process.env.NODE_ENV !== 'production') {
    console.log('[SERVER] Booting development container...');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    console.log('[SERVER] Booting production container...');
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`
======================================================
  NeuralHire — AI Recruitment Engine (Personal Project)
  Backend Server running on port ${PORT}
  Host: 0.0.0.0 · Gemini AI v2.5 Flash Powered
======================================================
    `);
  });
}

startServer().catch(err => {
  console.error('[CRITICAL] Server failed to bootstrap:', err);
  process.exit(1);
});
