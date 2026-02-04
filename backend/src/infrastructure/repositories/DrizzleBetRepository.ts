import { eq, and, count, desc, sql } from 'drizzle-orm';
import { db } from '../database/config';
import { bets } from '../database/schemas';
import { Bet, BetStatus, BetType } from '../../domain/entities/Bet';
import { BetRepository } from '../../domain/repositories/BetRepository';

export class DrizzleBetRepository implements BetRepository {
  async findById(id: string): Promise<Bet | null> {
    const result = await db.query.bets.findFirst({
      where: eq(bets.id, id),
    });
    
    if (!result) return null;
    return this.mapToEntity(result);
  }

  async findByUser(userId: string): Promise<Bet[]> {
    const results = await db.query.bets.findMany({
      where: eq(bets.userId, userId),
      orderBy: desc(bets.createdAt),
    });
    return results.map(r => this.mapToEntity(r));
  }

  async findByTournament(tournamentId: string): Promise<Bet[]> {
    const results = await db.query.bets.findMany({
      where: eq(bets.tournamentId, tournamentId),
      orderBy: desc(bets.createdAt),
    });
    return results.map(r => this.mapToEntity(r));
  }

  async findByMatch(matchId: string): Promise<Bet[]> {
    const results = await db.query.bets.findMany({
      where: eq(bets.matchId, matchId),
    });
    return results.map(r => this.mapToEntity(r));
  }

  async findByUserAndTournament(userId: string, tournamentId: string): Promise<Bet[]> {
    const results = await db.query.bets.findMany({
      where: and(
        eq(bets.userId, userId),
        eq(bets.tournamentId, tournamentId)
      ),
    });
    return results.map(r => this.mapToEntity(r));
  }

  async findByUserAndMatch(userId: string, matchId: string): Promise<Bet[]> {
    const results = await db.query.bets.findMany({
      where: and(
        eq(bets.userId, userId),
        eq(bets.matchId, matchId)
      ),
    });
    return results.map(r => this.mapToEntity(r));
  }

  async findActiveByTournament(tournamentId: string): Promise<Bet[]> {
    const results = await db.query.bets.findMany({
      where: and(
        eq(bets.tournamentId, tournamentId),
        eq(bets.status, 'active')
      ),
    });
    return results.map(r => this.mapToEntity(r));
  }

  async findByStatus(status: BetStatus): Promise<Bet[]> {
    const results = await db.query.bets.findMany({
      where: eq(bets.status, status),
    });
    return results.map(r => this.mapToEntity(r));
  }

  async findByType(type: BetType): Promise<Bet[]> {
    const results = await db.query.bets.findMany({
      where: eq(bets.betType, type),
    });
    return results.map(r => this.mapToEntity(r));
  }

  async save(bet: Bet): Promise<void> {
    const data = this.mapToDatabase(bet);
    await db.insert(bets).values(data);
  }

  async update(bet: Bet): Promise<void> {
    const data = this.mapToDatabase(bet);
    await db.update(bets)
      .set(data)
      .where(eq(bets.id, bet.id));
  }

  async delete(id: string): Promise<void> {
    await db.delete(bets).where(eq(bets.id, id));
  }

  async countByTournament(tournamentId: string): Promise<number> {
    const result = await db.select({ count: count() })
      .from(bets)
      .where(eq(bets.tournamentId, tournamentId));
    
    return result[0]?.count || 0;
  }

  async countByUser(userId: string): Promise<number> {
    const result = await db.select({ count: count() })
      .from(bets)
      .where(eq(bets.userId, userId));
    
    return result[0]?.count || 0;
  }

  async getLeaderboard(tournamentId?: string): Promise<{ userId: string; totalPoints: number; correctBets: number }[]> {
    let query = db.select({
      userId: bets.userId,
      totalPoints: sql<number>`COALESCE(SUM(${bets.points}), 0)`,
      correctBets: sql<number>`COUNT(CASE WHEN ${bets.status} = 'won' THEN 1 END)`,
    })
    .from(bets)
    .where(tournamentId ? eq(bets.tournamentId, tournamentId) : undefined)
    .groupBy(bets.userId)
    .orderBy(desc(sql<number>`COALESCE(SUM(${bets.points}), 0)`));

    const results = await query;
    
    return results.map(r => ({
      userId: r.userId,
      totalPoints: Number(r.totalPoints) || 0,
      correctBets: Number(r.correctBets) || 0,
    }));
  }

  private mapToEntity(data: typeof bets.$inferSelect): Bet {
    return new Bet({
      id: data.id,
      userId: data.userId,
      tournamentId: data.tournamentId,
      matchId: data.matchId || undefined,
      betType: data.betType as BetType,
      selectedPlayerId: data.selectedPlayerId,
      status: data.status as BetStatus,
      points: data.points || undefined,
      createdAt: data.createdAt,
      resolvedAt: data.resolvedAt || undefined,
    });
  }

  private mapToDatabase(bet: Bet): typeof bets.$inferInsert {
    const data = bet.toJSON();
    return {
      id: data.id,
      userId: data.userId,
      tournamentId: data.tournamentId,
      matchId: data.matchId,
      betType: data.betType,
      selectedPlayerId: data.selectedPlayerId,
      status: data.status,
      points: data.points,
      createdAt: data.createdAt,
      resolvedAt: data.resolvedAt,
    };
  }
}