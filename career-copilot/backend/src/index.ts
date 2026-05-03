import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

import { migrate } from './models/db';
import { errorHandler } from './middleware/errorHandler';
import authRoutes from './routes/auth';
import pipelineRoutes from './routes/pipeline';
import resumeRoutes from './routes/resume';
import skillsRoutes from './routes/skills';

dotenv.config();

const app = express();
const PORT = process.env.PORT ?? 4000;

// Security
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL ?? 'http://localhost:5173',
  credentials: true,
}));

// Rate limiting
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, max: 20, standardHeaders: true }));
app.use('/api/resume', rateLimit({ windowMs: 60 * 1000, max: 10, standardHeaders: true }));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/pipeline', pipelineRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/skills', skillsRoutes);

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

// Global error handler
app.use(errorHandler);

async function start() {
  await migrate();
  app.listen(PORT, () => {
    console.log(`🚀 Backend running at http://localhost:${PORT}`);
  });
}

start().catch(console.error);
