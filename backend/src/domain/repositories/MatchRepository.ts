import { Match, MatchStatus } from '../entities/Match';

export interface MatchRepository {
  findById(id: string): Promise<Match | null>;
  findByTournament(tournamentId: string): Promise<Match[]>;
  findByTournamentAndRound(tournamentId: string, round: number): Promise<Match[]>;
  findByPlayer(playerId: string): Promise<Match[]>;
  findByStatus(status: MatchStatus): Promise<Match[]>;
  findNextMatches(matchId: string): Promise<Match[]>;
  findPendingByTournament(tournamentId: string): Promise<Match[]>;
  findFinishedByTournament(tournamentId: string): Promise<Match[]>;
  save(match: Match): Promise<void>;
  saveMany(matches: Match[]): Promise<void>;
  update(match: Match): Promise<void>;
  delete(id: string): Promise<void>;
  deleteByTournament(tournamentId: string): Promise<void>;
}