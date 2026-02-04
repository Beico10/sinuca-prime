/**
 * Rotas de Partidas
 */

import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth';
import { GenerateBracketUseCase } from '../../../application/usecases/match/GenerateBracketUseCase';
import { UpdateMatchScoreUseCase } from '../../../application/usecases/match/UpdateMatchScoreUseCase';
import { DrizzleTournamentRepository } from '../../../infrastructure/repositories/DrizzleTournamentRepository';
import { DrizzlePlayerRepository } from '../../../infrastructure/repositories/DrizzlePlayerRepository';
import { DrizzleMatchRepository } from '../../../infrastructure/repositories/DrizzleMatchRepository';

const app = new Hono();
const tournamentRepository = new DrizzleTournamentRepository();
const playerRepository = new DrizzlePlayerRepository();
const matchRepository = new DrizzleMatchRepository();

// Schema de geração de chaveamento
const generateBracketSchema = z.object({
  maxScore: z.number().int().min(1).max(25).optional(),
});

// Schema de atualização de placar
const updateScoreSchema = z.object({
  scoreA: z.number().int().min(0),
  scoreB: z.number().int().min(0),
});

// POST /matches/tournaments/:id/generate-bracket - Gera chaveamento
app.post('/tournaments/:id/generate-bracket', requireAuth, zValidator('json', generateBracketSchema), async (c) => {
  const tournamentId = c.req.param('id');
  const data = c.req.valid('json');
  const user = c.get('user')!;
  
  const useCase = new GenerateBracketUseCase(
    tournamentRepository,
    playerRepository,
    matchRepository
  );
  
  const result = await useCase.execute({
    tournamentId,
    organizerId: user.id,
    organizerRole: user.role,
    maxScore: data.maxScore,
  });
  
  return c.json({
    success: true,
    data: result,
  });
});

// PATCH /matches/:id/score - Atualiza placar
app.patch('/:id/score', requireAuth, zValidator('json', updateScoreSchema), async (c) => {
  const matchId = c.req.param('id');
  const data = c.req.valid('json');
  const user = c.get('user')!;
  
  const useCase = new UpdateMatchScoreUseCase(
    matchRepository,
    tournamentRepository,
    playerRepository
  );
  
  const result = await useCase.execute({
    matchId,
    organizerId: user.id,
    organizerRole: user.role,
    scoreA: data.scoreA,
    scoreB: data.scoreB,
  });
  
  return c.json({
    success: true,
    data: result,
  });
});

// GET /matches/:id - Detalhes da partida
app.get('/:id', async (c) => {
  const matchId = c.req.param('id');
  
  const match = await matchRepository.findById(matchId);
  if (!match) {
    return c.json({
      success: false,
      error: { code: 'MATCH_NOT_FOUND', message: 'Partida não encontrada' },
    }, 404);
  }
  
  return c.json({
    success: true,
    data: {
      id: match.id,
      tournamentId: match.tournamentId,
      round: match.round,
      roundName: match.roundName,
      matchNumber: match.matchNumber,
      playerAId: match.playerAId,
      playerBId: match.playerBId,
      scoreA: match.scoreA,
      scoreB: match.scoreB,
      maxScore: match.maxScore,
      winnerId: match.winnerId,
      status: match.status,
      scheduledAt: match.scheduledAt,
      startedAt: match.startedAt,
      finishedAt: match.finishedAt,
    },
  });
});

export default app;