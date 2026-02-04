/**
 * Rotas de Créditos e Links (Apenas Master)
 */

import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { requireAuth, requireRole } from '../middleware/auth';
import { CreateCreditUseCase } from '../../../application/usecases/credit/CreateCreditUseCase';
import { GenerateTournamentLinkUseCase } from '../../../application/usecases/credit/GenerateTournamentLinkUseCase';
import { RedeemLinkUseCase } from '../../../application/usecases/credit/RedeemLinkUseCase';
import { DrizzleCreditRepository } from '../../../infrastructure/repositories/DrizzleCreditRepository';
import { DrizzleTournamentLinkRepository } from '../../../infrastructure/repositories/DrizzleTournamentLinkRepository';

const app = new Hono();
const creditRepository = new DrizzleCreditRepository();
const linkRepository = new DrizzleTournamentLinkRepository();

// Schema de criação de crédito
const createCreditSchema = z.object({
  expiresAt: z.string().datetime().optional(),
});

// Schema de geração de link
const generateLinkSchema = z.object({
  creditId: z.string().uuid(),
  expiresAt: z.string().datetime().optional(),
});

// Schema de resgate de link
const redeemLinkSchema = z.object({
  token: z.string(),
});

// GET /credits - Lista créditos (apenas master)
app.get('/', requireAuth, requireRole('master'), async (c) => {
  const user = c.get('user')!;
  
  const credits = await creditRepository.findByCreatedBy(user.id);
  
  return c.json({
    success: true,
    data: credits.map(c => ({
      id: c.id,
      status: c.status,
      createdAt: c.createdAt,
      expiresAt: c.expiresAt,
      usedById: c.usedById,
      usedAt: c.usedAt,
    })),
  });
});

// POST /credits - Cria novo crédito (apenas master)
app.post('/', requireAuth, requireRole('master'), zValidator('json', createCreditSchema), async (c) => {
  const data = c.req.valid('json');
  const user = c.get('user')!;
  
  const useCase = new CreateCreditUseCase(creditRepository);
  
  const result = await useCase.execute({
    masterId: user.id,
    masterRole: user.role,
    expiresAt: data.expiresAt ? new Date(data.expiresAt) : undefined,
  });
  
  return c.json({
    success: true,
    data: result,
  }, 201);
});

// POST /credits/links - Gera link para um crédito (apenas master)
app.post('/links', requireAuth, requireRole('master'), zValidator('json', generateLinkSchema), async (c) => {
  const data = c.req.valid('json');
  const user = c.get('user')!;
  
  const useCase = new GenerateTournamentLinkUseCase(creditRepository, linkRepository);
  
  const result = await useCase.execute({
    masterId: user.id,
    masterRole: user.role,
    creditId: data.creditId,
    expiresAt: data.expiresAt ? new Date(data.expiresAt) : undefined,
  });
  
  return c.json({
    success: true,
    data: result,
  });
});

// GET /credits/links - Lista links (apenas master)
app.get('/links', requireAuth, requireRole('master'), async (c) => {
  const user = c.get('user')!;
  
  const links = await linkRepository.findByCreatedBy(user.id);
  
  return c.json({
    success: true,
    data: links.map(l => ({
      id: l.id,
      token: l.token,
      creditId: l.creditId,
      status: l.status,
      expiresAt: l.expiresAt,
      usedAt: l.usedAt,
      usedById: l.usedById,
    })),
  });
});

// POST /credits/redeem - Resgata um link (qualquer usuário autenticado)
app.post('/redeem', requireAuth, zValidator('json', redeemLinkSchema), async (c) => {
  const data = c.req.valid('json');
  const user = c.get('user')!;
  
  const useCase = new RedeemLinkUseCase(creditRepository, linkRepository);
  
  const result = await useCase.execute({
    token: data.token,
    userId: user.id,
    userRole: user.role,
  });
  
  return c.json({
    success: true,
    data: result,
  });
});

export default app;