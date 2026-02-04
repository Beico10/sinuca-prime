import { eq, count } from 'drizzle-orm';
import { db } from '../database/config';
import { credits } from '../database/schemas';
import { Credit, CreditStatus } from '../../domain/entities/Credit';
import { CreditRepository } from '../../domain/repositories/CreditRepository';

export class DrizzleCreditRepository implements CreditRepository {
  async findById(id: string): Promise<Credit | null> {
    const result = await db.query.credits.findFirst({
      where: eq(credits.id, id),
    });
    
    if (!result) return null;
    return this.mapToEntity(result);
  }

  async findByStatus(status: CreditStatus): Promise<Credit[]> {
    const results = await db.query.credits.findMany({
      where: eq(credits.status, status),
    });
    return results.map(r => this.mapToEntity(r));
  }

  async findAvailable(): Promise<Credit[]> {
    const results = await db.query.credits.findMany({
      where: eq(credits.status, 'available'),
    });
    return results.map(r => this.mapToEntity(r));
  }

  async findByCreatedBy(masterId: string): Promise<Credit[]> {
    const results = await db.query.credits.findMany({
      where: eq(credits.createdById, masterId),
    });
    return results.map(r => this.mapToEntity(r));
  }

  async findByUsedBy(organizerId: string): Promise<Credit[]> {
    const results = await db.query.credits.findMany({
      where: eq(credits.usedById, organizerId),
    });
    return results.map(r => this.mapToEntity(r));
  }

  async save(credit: Credit): Promise<void> {
    const data = this.mapToDatabase(credit);
    await db.insert(credits).values(data);
  }

  async update(credit: Credit): Promise<void> {
    const data = this.mapToDatabase(credit);
    await db.update(credits)
      .set(data)
      .where(eq(credits.id, credit.id));
  }

  async countByStatus(status: CreditStatus): Promise<number> {
    const result = await db.select({ count: count() })
      .from(credits)
      .where(eq(credits.status, status));
    
    return result[0]?.count || 0;
  }

  private mapToEntity(data: typeof credits.$inferSelect): Credit {
    return new Credit({
      id: data.id,
      status: data.status as CreditStatus,
      createdById: data.createdById,
      usedById: data.usedById || undefined,
      usedAt: data.usedAt || undefined,
      tournamentId: data.tournamentId || undefined,
      createdAt: data.createdAt,
      expiresAt: data.expiresAt || undefined,
    });
  }

  private mapToDatabase(credit: Credit): typeof credits.$inferInsert {
    const data = credit.toJSON();
    return {
      id: data.id,
      status: data.status,
      createdById: data.createdById,
      usedById: data.usedById,
      usedAt: data.usedAt,
      tournamentId: data.tournamentId,
      createdAt: data.createdAt,
      expiresAt: data.expiresAt,
    };
  }
}