import { eq, count } from 'drizzle-orm';
import { db } from '../database/config';
import { tournamentLinks } from '../database/schemas';
import { TournamentLink, TournamentLinkStatus } from '../../domain/entities/TournamentLink';
import { TournamentLinkRepository } from '../../domain/repositories/TournamentLinkRepository';

export class DrizzleTournamentLinkRepository implements TournamentLinkRepository {
  async findById(id: string): Promise<TournamentLink | null> {
    const result = await db.query.tournamentLinks.findFirst({
      where: eq(tournamentLinks.id, id),
    });
    
    if (!result) return null;
    return this.mapToEntity(result);
  }

  async findByToken(token: string): Promise<TournamentLink | null> {
    const result = await db.query.tournamentLinks.findFirst({
      where: eq(tournamentLinks.token, token),
    });
    
    if (!result) return null;
    return this.mapToEntity(result);
  }

  async findByCreditId(creditId: string): Promise<TournamentLink | null> {
    const result = await db.query.tournamentLinks.findFirst({
      where: eq(tournamentLinks.creditId, creditId),
    });
    
    if (!result) return null;
    return this.mapToEntity(result);
  }

  async findByStatus(status: TournamentLinkStatus): Promise<TournamentLink[]> {
    const results = await db.query.tournamentLinks.findMany({
      where: eq(tournamentLinks.status, status),
    });
    return results.map(r => this.mapToEntity(r));
  }

  async findByCreatedBy(masterId: string): Promise<TournamentLink[]> {
    const results = await db.query.tournamentLinks.findMany({
      where: eq(tournamentLinks.createdById, masterId),
    });
    return results.map(r => this.mapToEntity(r));
  }

  async save(link: TournamentLink): Promise<void> {
    const data = this.mapToDatabase(link);
    await db.insert(tournamentLinks).values(data);
  }

  async update(link: TournamentLink): Promise<void> {
    const data = this.mapToDatabase(link);
    await db.update(tournamentLinks)
      .set(data)
      .where(eq(tournamentLinks.id, link.id));
  }

  async countByStatus(status: TournamentLinkStatus): Promise<number> {
    const result = await db.select({ count: count() })
      .from(tournamentLinks)
      .where(eq(tournamentLinks.status, status));
    
    return result[0]?.count || 0;
  }

  private mapToEntity(data: typeof tournamentLinks.$inferSelect): TournamentLink {
    return new TournamentLink({
      id: data.id,
      token: data.token,
      creditId: data.creditId,
      status: data.status as TournamentLinkStatus,
      expiresAt: data.expiresAt || undefined,
      usedAt: data.usedAt || undefined,
      usedById: data.usedById || undefined,
      createdById: data.createdById,
      createdAt: data.createdAt,
    });
  }

  private mapToDatabase(link: TournamentLink): typeof tournamentLinks.$inferInsert {
    const data = link.toJSON();
    return {
      id: data.id,
      token: data.token,
      creditId: data.creditId,
      status: data.status,
      expiresAt: data.expiresAt,
      usedAt: data.usedAt,
      usedById: data.usedById,
      createdById: data.createdById,
      createdAt: data.createdAt,
    };
  }
}