/**
 * Caso de Uso: Gerar Chaveamento
 * 
 * Gera as partidas do torneio automaticamente baseado nos jogadores confirmados.
 * Suporta eliminação simples (mata-mata).
 */

import { v4 as uuidv4 } from 'uuid';
import { Match } from '../../../domain/entities/Match';
import { TournamentRepository } from '../../../domain/repositories/TournamentRepository';
import { PlayerRepository } from '../../../domain/repositories/PlayerRepository';
import { MatchRepository } from '../../../domain/repositories/MatchRepository';
import { NotFoundError, ForbiddenError, ValidationError } from '../../../domain/errors/DomainError';

export interface GenerateBracketRequest {
  tournamentId: string;
  organizerId: string;
  organizerRole: string;
  maxScore?: number;
}

export interface GenerateBracketResponse {
  matches: {
    id: string;
    round: number;
    roundName: string;
    matchNumber: number;
    playerAId?: string;
    playerBId?: string;
  }[];
  totalRounds: number;
}

export class GenerateBracketUseCase {
  constructor(
    private tournamentRepository: TournamentRepository,
    private playerRepository: PlayerRepository,
    private matchRepository: MatchRepository
  ) {}

  async execute(request: GenerateBracketRequest): Promise<GenerateBracketResponse> {
    // Busca o torneio
    const tournament = await this.tournamentRepository.findById(request.tournamentId);
    if (!tournament) {
      throw new NotFoundError('Torneio', request.tournamentId);
    }

    // Verifica permissões
    const isOwner = tournament.organizerId === request.organizerId;
    const isMaster = request.organizerRole === 'master';
    
    if (!isOwner && !isMaster) {
      throw new ForbiddenError('Apenas o organizador pode gerar o chaveamento');
    }

    // Verifica status
    if (tournament.status !== 'active') {
      throw new ValidationError('Torneio deve estar ativo para gerar chaveamento');
    }

    // Busca jogadores confirmados
    const players = await this.playerRepository.findConfirmedByTournament(request.tournamentId);
    
    if (players.length < 2) {
      throw new ValidationError('É necessário pelo menos 2 jogadores confirmados');
    }

    // Remove partidas existentes
    await this.matchRepository.deleteByTournament(request.tournamentId);

    // Gera o chaveamento
    const maxScore = request.maxScore || 10;
    const matches = this.generateMatches(players.map(p => p.id), request.tournamentId, maxScore);

    // Salva as partidas
    await this.matchRepository.saveMany(matches);

    // Atualiza status do torneio
    tournament.start();
    await this.tournamentRepository.update(tournament);

    // Calcula número de rodadas
    const totalRounds = Math.max(...matches.map(m => m.round));

    return {
      matches: matches.map(m => ({
        id: m.id,
        round: m.round,
        roundName: m.roundName || `Rodada ${m.round}`,
        matchNumber: m.matchNumber,
        playerAId: m.playerAId,
        playerBId: m.playerBId,
      })),
      totalRounds,
    };
  }

  private generateMatches(playerIds: string[], tournamentId: string, maxScore: number): Match[] {
    const matches: Match[] = [];
    const numPlayers = playerIds.length;
    
    // Calcula potência de 2 mais próxima
    const nextPowerOf2 = Math.pow(2, Math.ceil(Math.log2(numPlayers)));
    const byes = nextPowerOf2 - numPlayers;
    
    // Embaralha jogadores
    const shuffledPlayers = [...playerIds].sort(() => Math.random() - 0.5);
    
    // Adiciona byes (jogadores que avançam automaticamente)
    const playersWithByes = [...shuffledPlayers];
    for (let i = 0; i < byes; i++) {
      playersWithByes.push(`bye_${i}`);
    }

    // Gera primeira rodada
    const firstRoundMatches: Match[] = [];
    const numFirstRoundMatches = playersWithByes.length / 2;
    
    for (let i = 0; i < numFirstRoundMatches; i++) {
      const playerA = playersWithByes[i * 2];
      const playerB = playersWithByes[i * 2 + 1];
      
      const match = new Match({
        id: uuidv4(),
        tournamentId,
        round: 1,
        roundName: this.getRoundName(1, numFirstRoundMatches),
        matchNumber: i + 1,
        playerAId: playerA.startsWith('bye_') ? undefined : playerA,
        playerBId: playerB.startsWith('bye_') ? undefined : playerB,
        scoreA: 0,
        scoreB: 0,
        maxScore,
        status: 'scheduled',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      
      firstRoundMatches.push(match);
    }
    
    matches.push(...firstRoundMatches);

    // Gera rodadas subsequentes
    let currentRound = 2;
    let matchesInRound = numFirstRoundMatches / 2;
    let previousRoundMatches = firstRoundMatches;

    while (matchesInRound >= 1) {
      const currentRoundMatches: Match[] = [];
      
      for (let i = 0; i < matchesInRound; i++) {
        const prevMatchA = previousRoundMatches[i * 2];
        const prevMatchB = previousRoundMatches[i * 2 + 1];
        
        const match = new Match({
          id: uuidv4(),
          tournamentId,
          round: currentRound,
          roundName: this.getRoundName(currentRound, matchesInRound),
          matchNumber: i + 1,
          scoreA: 0,
          scoreB: 0,
          maxScore,
          status: 'scheduled',
          createdAt: new Date(),
          updatedAt: new Date(),
        });
        
        // Atualiza referências das partidas anteriores
        prevMatchA.nextMatchId = match.id;
        prevMatchA.nextMatchPosition = 'A';
        prevMatchB.nextMatchId = match.id;
        prevMatchB.nextMatchPosition = 'B';
        
        currentRoundMatches.push(match);
      }
      
      matches.push(...currentRoundMatches);
      previousRoundMatches = currentRoundMatches;
      matchesInRound /= 2;
      currentRound++;
    }

    return matches;
  }

  private getRoundName(round: number, matchesInRound: number): string {
    if (matchesInRound === 1) return 'Final';
    if (matchesInRound === 2) return 'Semifinal';
    if (matchesInRound === 4) return 'Quartas de Final';
    if (matchesInRound === 8) return 'Oitavas de Final';
    return `Rodada ${round}`;
  }
}