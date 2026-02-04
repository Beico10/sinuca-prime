/**
 * Rotas de Jogadores / Inscrições
 */

import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth';
import { RegisterPlayerUseCase } from '../../../application/usecases/player/RegisterPlayerUseCase';
import { ConfirmPaymentUseCase } from '../../../application/usecases/player/ConfirmPaymentUseCase';
import { DrizzleTournamentRepository } from '../../../infrastructure/repositories/DrizzleTournamentRepository';
import { DrizzlePlayerRepository } from '../../../infrastructure/repositories/DrizzlePlayerRepository';

const app = new Hono();
const tournamentRepository = new DrizzleTournamentRepository();
const playerRepository = new DrizzlePlayerRepository();

// Schema de inscrição
const registerSchema = z.object({
  tournamentId: z.string().uuid(),
  externalPixReference: z.string().optional(),
});

// Schema de confirmação de pagamento
const confirmPaymentSchema = z.object({
  notes: z.string().optional(),
});

// POST /players/register - Inscreve usuário em torneio
app.post('/register', requireAuth, zValidator('json', registerSchema), async (c) => {
  const data = c.req.valid('json');
  const user = c.get('user')!;
  
  const useCase = new RegisterPlayerUseCase(tournamentRepository, playerRepository);
  
  const result = await useCase.execute({
    userId: user.id,
    tournamentId: data.tournamentId,
    externalPixReference: data.externalPixReference,
  });
  
  return c.json({
    success: true,
    data: result,
  }, 201);
});

// POST /players/:id/confirm-payment - Confirma pagamento (organizador)
app.post('/:id/confirm-payment', requireAuth, zValidator('json', confirmPaymentSchema), async (c) => {
  const playerId = c.req.param('id');
  const data = c.req.valid('json');
  const user = c.get('user')!;
  
  const useCase = new ConfirmPaymentUseCase(playerRepository, tournamentRepository);
  
  const result = await useCase.execute({
    playerId,
    organizerId: user.id,
    organizerRole: user.role,
    notes: data.notes,
  });
  
  return c.json({
    success: true,
    data: result,
  });
});

// GET /players/my-registrations - Lista inscrições do usuário logado
app.get('/my-registrations', requireAuth, async (c) => {
  const user = c.get('user')!;
  
  const players = await playerRepository.findByUser(user.id);
  
  return c.json({
    success: true,
    data: players.map(p => ({
      id: p.id,
      tournamentId: p.tournamentId,
      status: p.status,
      paymentStatus: p.paymentStatus,
      registeredAt: p.registeredAt,
    })),
  });
});

export default app;