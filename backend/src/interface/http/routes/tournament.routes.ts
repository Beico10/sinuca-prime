/**
 * Rotas de Torneios
 */

import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { requireAuth, requireRole } from '../middleware/auth';
import { CreateTournamentUseCase } from '../../../application/usecases/tournament/CreateTournamentUseCase';
import { UpdateTournamentUseCase } from '../../../application/usecases/tournament/UpdateTournamentUseCase';
import { DrizzleTournamentRepository } from '../../../infrastructure/repositories/DrizzleTournamentRepository';
import { DrizzleCreditRepository } from '../../../infrastructure/repositories/DrizzleCreditRepository';
import { DrizzleTournamentLinkRepository } from '../../../infrastructure/repositories/DrizzleTournamentLinkRepository';
import { db } from '../../../infrastructure/database/config';

const app = new Hono();
const tournamentRepository = new DrizzleTournamentRepository();
const creditRepository = new DrizzleCreditRepository();
const linkRepository = new DrizzleTournamentLinkRepository();

// Schema de criação
const createTournamentSchema = z.object({
  name: z.string().min(3, 'Nome deve ter pelo menos 3 caracteres'),
  description: z.string().optional(),
  location: z.string().min(2, 'Localização é obrigatória'),
  address: z.string().optional(),
  startDate: z.string().datetime(),
  endDate: z.string().datetime().optional(),
  registrationDeadline: z.string().datetime().optional(),
  prizeText: z.string().optional(),
  entryFee: z.number().int().min(0).optional(),
  pixKey: z.string().optional(),
  maxPlayers: z.number().int().min(2).optional(),
  creditId: z.string().uuid('ID do crédito inválido'),
  linkToken: z.string().min(10, 'Token do link inválido'),
});

// Schema de atualização
const updateTournamentSchema = z.object({
  name: z.string().min(3).optional(),
  description: z.string().optional(),
  location: z.string().min(2).optional(),
  address: z.string().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  registrationDeadline: z.string().datetime().optional(),
  prizeText: z.string().optional(),
  entryFee: z.number().int().min(0).optional(),
  pixKey: z.string().optional(),
  maxPlayers: z.number().int().min(2).optional(),
});

// GET /tournaments - Lista torneios públicos
app.get('/', async (c) => {
  const query = c.req.query();
  const status = query.status as any;
  const limit = query.limit ? parseInt(query.limit) : undefined;
  const offset = query.offset ? parseInt(query.offset) : undefined;
  
  const tournaments = await tournamentRepository.findPublic({
    status,
    limit,
    offset,
  });
  
  return c.json({
    success: true,
    data: tournaments.map(t => ({
      id: t.id,
      name: t.name,
      description: t.description,
      location: t.location,
      startDate: t.startDate,
      status: t.status,
      prizeText: t.prizeText,
      maxPlayers: t.maxPlayers,
    })),
  });
});

// GET /tournaments/:id - Detalhes de um torneio
app.get('/:id', async (c) => {
  const id = c.req.param('id');
  
  const tournament = await tournamentRepository.findById(id);
  if (!tournament) {
    return c.json({
      success: false,
      error: { code: 'TOURNAMENT_NOT_FOUND', message: 'Torneio não encontrado' },
    }, 404);
  }
  
  return c.json({
    success: true,
    data: {
      id: tournament.id,
      name: tournament.name,
      description: tournament.description,
      location: tournament.location,
      address: tournament.address,
      startDate: tournament.startDate,
      endDate: tournament.endDate,
      registrationDeadline: tournament.registrationDeadline,
      prizeText: tournament.prizeText,
      entryFee: tournament.entryFee,
      maxPlayers: tournament.maxPlayers,
      status: tournament.status,
      featureFlags: tournament.featureFlags,
    },
  });
});

// POST /tournaments - Cria novo torneio
app.post('/', requireAuth, zValidator('json', createTournamentSchema), async (c) => {
  const data = c.req.valid('json');
  const user = c.get('user')!;
  
  const useCase = new CreateTournamentUseCase(
    tournamentRepository,
    creditRepository,
    linkRepository
  );
  
  const result = await useCase.execute({
    ...data,
    startDate: new Date(data.startDate),
    endDate: data.endDate ? new Date(data.endDate) : undefined,
    registrationDeadline: data.registrationDeadline ? new Date(data.registrationDeadline) : undefined,
    organizerId: user.id,
    organizerRole: user.role,
  });
  
  return c.json({
    success: true,
    data: result,
  }, 201);
});

// PATCH /tournaments/:id - Atualiza torneio
app.patch('/:id', requireAuth, zValidator('json', updateTournamentSchema), async (c) => {
  const id = c.req.param('id');
  const data = c.req.valid('json');
  const user = c.get('user')!;
  
  const useCase = new UpdateTournamentUseCase(tournamentRepository);
  
  const result = await useCase.execute({
    tournamentId: id,
    ...data,
    startDate: data.startDate ? new Date(data.startDate) : undefined,
    endDate: data.endDate ? new Date(data.endDate) : undefined,
    registrationDeadline: data.registrationDeadline ? new Date(data.registrationDeadline) : undefined,
    userId: user.id,
    userRole: user.role,
  });
  
  return c.json({
    success: true,
    data: result,
  });
});

// GET /tournaments/:id/players - Lista jogadores do torneio
app.get('/:id/players', async (c) => {
  const id = c.req.param('id');
  
  const tournament = await tournamentRepository.findById(id);
  if (!tournament) {
    return c.json({
      success: false,
      error: { code: 'TOURNAMENT_NOT_FOUND', message: 'Torneio não encontrado' },
    }, 404);
  }
  
  // Busca jogadores com info do usuário
  const players = await db.query.players.findMany({
    where: (players, { eq }) => eq(players.tournamentId, id),
    with: {
      user: {
        columns: {
          id: true,
          name: true,
          city: true,
          state: true,
        },
      },
    },
  });
  
  return c.json({
    success: true,
    data: players.map(p => ({
      id: p.id,
      userId: p.userId,
      name: p.user.name,
      city: p.user.city,
      state: p.user.state,
      status: p.status,
      ranking: p.ranking,
    })),
  });
});

// GET /tournaments/:id/matches - Lista partidas do torneio
app.get('/:id/matches', async (c) => {
  const id = c.req.param('id');
  
  const tournament = await tournamentRepository.findById(id);
  if (!tournament) {
    return c.json({
      success: false,
      error: { code: 'TOURNAMENT_NOT_FOUND', message: 'Torneio não encontrado' },
    }, 404);
  }
  
  const matches = await db.query.matches.findMany({
    where: (matches, { eq }) => eq(matches.tournamentId, id),
    orderBy: (matches, { asc }) => [asc(matches.round), asc(matches.matchNumber)],
    with: {
      playerA: {
        with: {
          user: {
            columns: {
              name: true,
            },
          },
        },
      },
      playerB: {
        with: {
          user: {
            columns: {
              name: true,
            },
          },
        },
      },
    },
  });
  
  return c.json({
    success: true,
    data: matches.map(m => ({
      id: m.id,
      round: m.round,
      roundName: m.roundName,
      matchNumber: m.matchNumber,
      playerA: m.playerA ? {
        id: m.playerA.id,
        name: m.playerA.user.name,
      } : null,
      playerB: m.playerB ? {
        id: m.playerB.id,
        name: m.playerB.user.name,
      } : null,
      scoreA: m.scoreA,
      scoreB: m.scoreB,
      maxScore: m.maxScore,
      winnerId: m.winnerId,
      status: m.status,
      scheduledAt: m.scheduledAt,
    })),
  });
});

export default app;