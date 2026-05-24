import express from 'express';
import cors from 'cors';
import { routes } from '../server/routes';

const app = express();

app.use(cors());
app.use(express.json({ limit: '12mb' }));
app.use(express.urlencoded({ extended: true, limit: '12mb' }));

// Vercel routes all /api/* to this file. We map our Express routes to /api
app.use('/api', routes);
app.use('/', routes); // Fallback in case Vercel strips /api

export default app;
