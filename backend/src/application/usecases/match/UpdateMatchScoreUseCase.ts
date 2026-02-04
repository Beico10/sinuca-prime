/**
 * Caso de Uso: Atualizar Placar da Partida
 * 
 * Atualiza o placar e finaliza a partida, avançando o vencedor.
 */

import { MatchRepository } from '../../../domain/repositories/MatchRepository';
import { TournamentRepository } from '../../../domain/repositories/TournamentRepository';
import { PlayerRepository } from '../../../domain/repositories/PlayerRepository';
import { NotFoundError, ForbiddenError, ValidationError } from '../../../domain/errors/DomainError';

export interface UpdateMatchScoreRequest {
  matchId: string;
  organizerId: string;
  organizerRole: string;
  scoreA: number;
  scoreB: number;
}

export interface UpdateMatchScoreResponse {
  match: {
    id: string;
    scoreA: number;
    scoreB: number;
    status: string;
    winnerId?: string;
  };
  nextMatch?: {
    id: string;
    playerAId?: string;
    playerBId?: string;
  };
}

export class UpdateMatchScoreUseCase {
  constructor(
    private matchRepository: MatchRepository,
    private tournamentRepository: TournamentRepository,
    private playerRepository: PlayerRepository
  ) {}

  async execute(request: UpdateMatchScoreRequest): Promise<UpdateMatchScoreResponse> {
    // Busca a partida
    const match = await this.matchRepository.findById(request.matchId);
    if (!match) {
      throw new NotFoundError('Partida', request.matchId);
    }

    // Busca o torneio para verificar permissões
    const tournament = await this.tournamentRepository.findById(match.tournamentId);
    if (!tournament) {
      throw new NotFoundError('Torneio');
    }

    // Verifica permissões
    const isOwner = tournament.organizerId === request.organizerId;
    const isMaster = request.organizerRole === 'master';
    
    if (!isOwner && !isMaster) {
      throw new ForbiddenError('Apenas o organizador pode atualizar o placar');
    }

    // Se a partida não está em andamento, inicia
    if (match.status === 'scheduled') {
      match.start();
    }

    if (match.status !== 'in_progress') {
      throw new ValidationError('Partida não está em andamento');
    }

    // Atualiza placar
    match.updateScore(request.scoreA, request.scoreB);

    // Verifica se alguém atingiu a pontuação máxima
    let nextMatch = undefined;
    
    if (request.scoreA === match.maxScore || request.scoreB === match.maxScore) {
      // Finaliza a partida
      match.finish();
      
      // Avança o vencedor para a próxima partida
      if (match.nextMatchId && match.winnerId) {
        const nextMatchEntity = await this.matchRepository.findById(match.nextMatchId);
        if (nextMatchEntity) {
          if (match.nextMatchPosition === 'A') {
            nextMatchEntity.setPlayerA(match.winnerId);
          } else {
            nextMatchEntity.setPlayerB(match.winnerId);
          }
          await this.matchRepository.update(nextMatchEntity);
          
          nextMatch = {
            id: nextMatchEntity.id,
            playerAId: nextMatchEntity.playerAId,
            playerBId: nextMatchEntity.playerBId,
          };
        }
      }

      // Elimina o perdedor
      if (match.loserId) {
        const loser = await this.playerRepository.findById(match.loserId);
        if (loser) {
          loser.eliminate();
          await this.playerRepository.update(loser);
        }
      }

      // Se for a final, coroa o campeão
      const isFinal = !match.nextMatchId;
      if (isFinal && match.winnerId) {
        const champion = await this.playerRepository.findById(match.winnerId);
        if (champion) {
          champion.crownAsChampion();
          await this.playerRepository.update(champion);
        }
        
        // Finaliza o torneio
        tournament.finish();
        await this.tournamentRepository.update(tournament);
      }
    }

    await this.matchRepository.update(match);

    return {
      match: {
        id: match.id,
        scoreA: match.scoreA,
        scoreB: match.scoreB,
        status: match.status,
        winnerId: match.winnerId,
      },
      nextMatch,
    };
  }
}