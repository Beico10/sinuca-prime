import { Player, PlayerStatus, PaymentStatus } from '../entities/Player';

export interface PlayerRepository {
  findById(id: string): Promise<Player | null>;
  findByUserAndTournament(userId: string, tournamentId: string): Promise<Player | null>;
  findByTournament(tournamentId: string): Promise<Player[]>;
  findByUser(userId: string): Promise<Player[]>;
  findActiveByTournament(tournamentId: string): Promise<Player[]>;
  findConfirmedByTournament(tournamentId: string): Promise<Player[]>;
  findByStatus(status: PlayerStatus): Promise<Player[]>;
  save(player: Player): Promise<void>;
  update(player: Player): Promise<void>;
  delete(id: string): Promise<void>;
  countByTournament(tournamentId: string): Promise<number>;
  countConfirmedByTournament(tournamentId: string): Promise<number>;
}