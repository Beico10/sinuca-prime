import { Tournament, TournamentStatus } from '../entities/Tournament';

export interface TournamentRepository {
  findById(id: string): Promise<Tournament | null>;
  findByOrganizer(organizerId: string): Promise<Tournament[]>;
  findByStatus(status: TournamentStatus): Promise<Tournament[]>;
  findActive(): Promise<Tournament[]>;
  findPublic(options?: {
    status?: TournamentStatus;
    limit?: number;
    offset?: number;
  }): Promise<Tournament[]>;
  save(tournament: Tournament): Promise<void>;
  update(tournament: Tournament): Promise<void>;
  delete(id: string): Promise<void>;
  count(options?: { status?: TournamentStatus; organizerId?: string }): Promise<number>;
}