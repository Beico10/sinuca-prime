import { TournamentLink, TournamentLinkStatus } from '../entities/TournamentLink';

export interface TournamentLinkRepository {
  findById(id: string): Promise<TournamentLink | null>;
  findByToken(token: string): Promise<TournamentLink | null>;
  findByCreditId(creditId: string): Promise<TournamentLink | null>;
  findByStatus(status: TournamentLinkStatus): Promise<TournamentLink[]>;
  findByCreatedBy(masterId: string): Promise<TournamentLink[]>;
  save(link: TournamentLink): Promise<void>;
  update(link: TournamentLink): Promise<void>;
  countByStatus(status: TournamentLinkStatus): Promise<number>;
}