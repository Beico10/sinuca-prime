/**
 * Rotas de Palpites (Bets)
 */

import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth';
import { CreateBetUseCase } from '../../../application/usecases/bet/CreateBetUseCase';
import { DrizzleTournamentRepository } from '../../../infrastructure/repositories/DrizzleTournamentRepository';
import { DrizzleMatchRepository } from '../../../infrastructure/repositories/DrizzleMatchRepository';
import { DrizzlePlayerRepository } from '../../../infrastructure/repositories/DrizzlePlayerRepository';
import { DrizzleBetRepository } from '../../../infrastructure/repositories/DrizzleBetRepository';

const app = new Hono();
const tournamentRepository = new DrizzleTournamentRepository();
const matchRepository = new DrizzleMatchRepository();
const playerRepository = new DrizzlePlayerRepository();
const betRepository = new DrizzleBetRepository();

// Schema de criação de palpite
const createBetSchema = z.object({
  tournamentId: z.string().uuid(),
  matchId: z.string().uuid().optional(),
  betType: z.enum(['match_winner', 'tournament_champion']),
  selectedPlayerId: z.string().uuid(),
});

// POST /bets - Cria novo palpite
app.post('/', requireAuth, zValidator('json', createBetSchema), async (c) => {
  const data = c.req.valid('json');
  const user = c.get('user')!;
  
  const useCase = new CreateBetUseCase(
    tournamentRepository,
    matchRepository,
    playerRepository,
    betRepository
  );
  
  const result = await useCase.execute({
    userId: user.id,
    tournamentId: data.tournamentId,
    matchId: data.matchId,
    betType: data.betType,
    selectedPlayerId: data.selectedPlayerId,
  });
  
  return c.json({
    success: true,
    data: result,
  }, 201);
});

// GET /bets/my-bets - Lista palpites do usuário
app.get('/my-bets', requireAuth, async (c) => {
  const user = c.get('user')!;
  
  const bets = await betRepository.findByUser(user.id);
  
  return c.json({
    success: true,
    data: bets.map(b => ({
      id: b.id,
      tournamentId: b.tournamentId,
      matchId: b.matchId,
      betType: b.betType,
      selectedPlayerId: b.selectedPlayerId,
      status: b.status,
      points: b.points,
      createdAt: b.createdAt,
    })),
  });
});

// GET /bets/tournaments/:id/leaderboard - Ranking de palpites
app.get('/tournaments/:id/leaderboard', async (c) => {
  const tournamentId = c.req.param('id');
  
  const leaderboard = await betRepository.getLeaderboard(tournamentId);
  
  return c.json({
    success: true,
    data: leaderboard,
  });
});

// GET /bets/leaderboard - Ranking geral da plataforma
app.get('/leaderboard', async (c) => {
  const leaderboard = await betRepository.getLeaderboard();
  
  return c.json({
    success: true,
    data: leaderboard,
  });
});

export default app;