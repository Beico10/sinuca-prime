import { Bet, BetStatus, BetType } from '../entities/Bet';

export interface BetRepository {
  findById(id: string): Promise<Bet | null>;
  findByUser(userId: string): Promise<Bet[]>;
  findByTournament(tournamentId: string): Promise<Bet[]>;
  findByMatch(matchId: string): Promise<Bet[]>;
  findByUserAndTournament(userId: string, tournamentId: string): Promise<Bet[]>;
  findByUserAndMatch(userId: string, matchId: string): Promise<Bet[]>;
  findActiveByTournament(tournamentId: string): Promise<Bet[]>;
  findByStatus(status: BetStatus): Promise<Bet[]>;
  findByType(type: BetType): Promise<Bet[]>;
  save(bet: Bet): Promise<void>;
  update(bet: Bet): Promise<void>;
  delete(id: string): Promise<void>;
  countByTournament(tournamentId: string): Promise<number>;
  countByUser(userId: string): Promise<number>;
  getLeaderboard(tournamentId?: string): Promise<{ userId: string; totalPoints: number; correctBets: number }[]>;
}