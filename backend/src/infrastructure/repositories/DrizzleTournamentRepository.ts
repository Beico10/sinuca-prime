import { eq, count, desc } from 'drizzle-orm';
import { db } from '../database/config';
import { tournaments } from '../database/schemas';
import { Tournament, TournamentStatus } from '../../domain/entities/Tournament';
import { TournamentRepository } from '../../domain/repositories/TournamentRepository';

export class DrizzleTournamentRepository implements TournamentRepository {
  async findById(id: string): Promise<Tournament | null> {
    const result = await db.query.tournaments.findFirst({
      where: eq(tournaments.id, id),
    });
    
    if (!result) return null;
    return this.mapToEntity(result);
  }

  async findByOrganizer(organizerId: string): Promise<Tournament[]> {
    const results = await db.query.tournaments.findMany({
      where: eq(tournaments.organizerId, organizerId),
      orderBy: desc(tournaments.createdAt),
    });
    return results.map(r => this.mapToEntity(r));
  }

  async findByStatus(status: TournamentStatus): Promise<Tournament[]> {
    const results = await db.query.tournaments.findMany({
      where: eq(tournaments.status, status),
      orderBy: desc(tournaments.startDate),
    });
    return results.map(r => this.mapToEntity(r));
  }

  async findActive(): Promise<Tournament[]> {
    const results = await db.query.tournaments.findMany({
      where: eq(tournaments.status, 'active'),
      orderBy: desc(tournaments.startDate),
    });
    return results.map(r => this.mapToEntity(r));
  }

  async findPublic(options?: { status?: TournamentStatus; limit?: number; offset?: number }): Promise<Tournament[]> {
    let query = db.query.tournaments.findMany({
      where: options?.status ? eq(tournaments.status, options.status) : undefined,
      orderBy: desc(tournaments.startDate),
      limit: options?.limit,
      offset: options?.offset,
    });
    
    const results = await query;
    return results.map(r => this.mapToEntity(r));
  }

  async save(tournament: Tournament): Promise<void> {
    const data = this.mapToDatabase(tournament);
    await db.insert(tournaments).values(data);
  }

  async update(tournament: Tournament): Promise<void> {
    const data = this.mapToDatabase(tournament);
    await db.update(tournaments)
      .set(data)
      .where(eq(tournaments.id, tournament.id));
  }

  async delete(id: string): Promise<void> {
    await db.delete(tournaments).where(eq(tournaments.id, id));
  }

  async count(options?: { status?: TournamentStatus; organizerId?: string }): Promise<number> {
    let conditions = undefined;
    
    if (options?.status) {
      conditions = eq(tournaments.status, options.status);
    }
    
    if (options?.organizerId) {
      conditions = eq(tournaments.organizerId, options.organizerId);
    }
    
    const result = await db.select({ count: count() })
      .from(tournaments)
      .where(conditions);
    
    return result[0]?.count || 0;
  }

  private mapToEntity(data: typeof tournaments.$inferSelect): Tournament {
    return new Tournament({
      id: data.id,
      name: data.name,
      description: data.description || undefined,
      location: data.location,
      address: data.address || undefined,
      startDate: data.startDate,
      endDate: data.endDate || undefined,
      registrationDeadline: data.registrationDeadline || undefined,
      prizeText: data.prizeText || undefined,
      entryFee: data.entryFee || undefined,
      pixKey: data.pixKey || undefined,
      maxPlayers: data.maxPlayers || undefined,
      status: data.status as TournamentStatus,
      organizerId: data.organizerId,
      creditId: data.creditId,
      featureFlags: data.featureFlags as any,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    });
  }

  private mapToDatabase(tournament: Tournament): typeof tournaments.$inferInsert {
    const data = tournament.toJSON();
    return {
      id: data.id,
      name: data.name,
      description: data.description,
      location: data.location,
      address: data.address,
      startDate: data.startDate,
      endDate: data.endDate,
      registrationDeadline: data.registrationDeadline,
      prizeText: data.prizeText,
      entryFee: data.entryFee,
      pixKey: data.pixKey,
      maxPlayers: data.maxPlayers,
      status: data.status,
      organizerId: data.organizerId,
      creditId: data.creditId,
      featureFlags: data.featureFlags,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };
  }
}