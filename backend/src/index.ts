/**
 * Plataforma Prime de Torneios de Sinuca
 * Backend API - Hono + Drizzle ORM + PostgreSQL
 */

import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { serve } from '@hono/node-server';
import 'dotenv/config';

import { authMiddleware } from './interface/http/middleware/auth';
import { errorHandler } from './interface/http/middleware/errorHandler';

// Rotas
import authRoutes from './interface/http/routes/auth.routes';
import tournamentRoutes from './interface/http/routes/tournament.routes';
import creditRoutes from './interface/http/routes/credit.routes';
import playerRoutes from './interface/http/routes/player.routes';
import matchRoutes from './interface/http/routes/match.routes';
import betRoutes from './interface/http/routes/bet.routes';

// Cria aplicação Hono
const app = new Hono();

// Middlewares globais
app.use(logger());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(authMiddleware);
app.use(errorHandler);

// Health check
app.get('/health', (c) => {
  return c.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

// Rotas da API
app.route('/api/auth', authRoutes);
app.route('/api/tournaments', tournamentRoutes);
app.route('/api/credits', creditRoutes);
app.route('/api/players', playerRoutes);
app.route('/api/matches', matchRoutes);
app.route('/api/bets', betRoutes);

// Rota raiz
app.get('/', (c) => {
  return c.json({
    name: 'Plataforma Prime de Torneios de Sinuca',
    version: '1.0.0',
    documentation: '/api/docs',
  });
});

// 404 handler
app.notFound((c) => {
  return c.json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'Rota não encontrada',
    },
  }, 404);
});

// Inicia servidor
const port = parseInt(process.env.PORT || '3001');

console.log(`🎱 Plataforma Prime de Torneios de Sinuca`);
console.log(`🚀 Servidor iniciando na porta ${port}...`);

serve({
  fetch: app.fetch,
  port,
}, (info) => {
  console.log(`✅ Servidor rodando em http://localhost:${info.port}`);
});

export default app;