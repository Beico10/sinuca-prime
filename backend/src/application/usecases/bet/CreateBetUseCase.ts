/**
 * Caso de Uso: Criar Palpite
 * 
 * Usuário faz um palpite em uma partida ou no campeão do torneio.
 */

import { v4 as uuidv4 } from 'uuid';
import { Bet } from '../../../domain/entities/Bet';
import { TournamentRepository } from '../../../domain/repositories/TournamentRepository';
import { MatchRepository } from '../../../domain/repositories/MatchRepository';
import { PlayerRepository } from '../../../domain/repositories/PlayerRepository';
import { BetRepository } from '../../../domain/repositories/BetRepository';
import { NotFoundError, ValidationError, ConflictError } from '../../../domain/errors/DomainError';

export interface CreateBetRequest {
  userId: string;
  tournamentId: string;
  matchId?: string;
  betType: 'match_winner' | 'tournament_champion';
  selectedPlayerId: string;
}

export interface CreateBetResponse {
  bet: {
    id: string;
    betType: string;
    selectedPlayerId: string;
    status: string;
    createdAt: Date;
  };
}

export class CreateBetUseCase {
  constructor(
    private tournamentRepository: TournamentRepository,
    private matchRepository: MatchRepository,
    private playerRepository: PlayerRepository,
    private betRepository: BetRepository
  ) {}

  async execute(request: CreateBetRequest): Promise<CreateBetResponse> {
    // Busca o torneio
    const tournament = await this.tournamentRepository.findById(request.tournamentId);
    if (!tournament) {
      throw new NotFoundError('Torneio', request.tournamentId);
    }

    // Verifica se palpites estão habilitados
    if (!tournament.isFeatureEnabled('publicPredictions')) {
      throw new ValidationError('Palpites não estão habilitados para este torneio');
    }

    // Verifica se o jogador existe no torneio
    const player = await this.playerRepository.findById(request.selectedPlayerId);
    if (!player || player.tournamentId !== request.tournamentId) {
      throw new NotFoundError('Jogador');
    }

    // Validações específicas por tipo de palpite
    if (request.betType === 'match_winner') {
      if (!request.matchId) {
        throw new ValidationError('ID da partida é obrigatório para palpite de vencedor');
      }

      const match = await this.matchRepository.findById(request.matchId);
      if (!match || match.tournamentId !== request.tournamentId) {
        throw new NotFoundError('Partida');
      }

      // Verifica se o jogador está na partida
      if (match.playerAId !== request.selectedPlayerId && match.playerBId !== request.selectedPlayerId) {
        throw new ValidationError('Jogador não participa desta partida');
      }

      // Verifica se a partida já começou
      if (match.status !== 'scheduled') {
        throw new ValidationError('Partida já iniciou, não é possível fazer palpite');
      }

      // Verifica se já existe palpite para esta partida
      const existingBet = await this.betRepository.findByUserAndMatch(request.userId, request.matchId);
      if (existingBet.length > 0) {
        throw new ConflictError('Você já fez um palpite para esta partida');
      }
    } else if (request.betType === 'tournament_champion') {
      // Verifica se já existe palpite de campeão
      const userBets = await this.betRepository.findByUserAndTournament(request.userId, request.tournamentId);
      const existingChampionBet = userBets.find(b => b.betType === 'tournament_champion');
      if (existingChampionBet) {
        throw new ConflictError('Você já fez um palpite de campeão para este torneio');
      }

      // Verifica se o torneio já começou
      if (tournament.status === 'finished' || tournament.status === 'cancelled') {
        throw new ValidationError('Torneio já finalizado');
      }
    }

    // Cria o palpite
    const bet = new Bet({
      id: uuidv4(),
      userId: request.userId,
      tournamentId: request.tournamentId,
      matchId: request.matchId,
      betType: request.betType,
      selectedPlayerId: request.selectedPlayerId,
      status: 'active',
      createdAt: new Date(),
    });

    await this.betRepository.save(bet);

    return {
      bet: {
        id: bet.id,
        betType: bet.betType,
        selectedPlayerId: bet.selectedPlayerId,
        status: bet.status,
        createdAt: bet.createdAt,
      },
    };
  }
}