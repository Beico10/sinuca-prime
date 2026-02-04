import { eq, and, inArray } from 'drizzle-orm';
import { db } from '../database/config';
import { matches } from '../database/schemas';
import { Match, MatchStatus } from '../../domain/entities/Match';
import { MatchRepository } from '../../domain/repositories/MatchRepository';

export class DrizzleMatchRepository implements MatchRepository {
  async findById(id: string): Promise<Match | null> {
    const result = await db.query.matches.findFirst({
      where: eq(matches.id, id),
    });
    
    if (!result) return null;
    return this.mapToEntity(result);
  }

  async findByTournament(tournamentId: string): Promise<Match[]> {
    const results = await db.query.matches.findMany({
      where: eq(matches.tournamentId, tournamentId),
      orderBy: [matches.round, matches.matchNumber],
    });
    return results.map(r => this.mapToEntity(r));
  }

  async findByTournamentAndRound(tournamentId: string, round: number): Promise<Match[]> {
    const results = await db.query.matches.findMany({
      where: and(
        eq(matches.tournamentId, tournamentId),
        eq(matches.round, round)
      ),
      orderBy: matches.matchNumber,
    });
    return results.map(r => this.mapToEntity(r));
  }

  async findByPlayer(playerId: string): Promise<Match[]> {
    const results = await db.query.matches.findMany({
      where: and(
        eq(matches.playerAId, playerId),
        eq(matches.playerBId, playerId)
      ),
    });
    return results.map(r => this.mapToEntity(r));
  }

  async findByStatus(status: MatchStatus): Promise<Match[]> {
    const results = await db.query.matches.findMany({
      where: eq(matches.status, status),
    });
    return results.map(r => this.mapToEntity(r));
  }

  async findNextMatches(matchId: string): Promise<Match[]> {
    const results = await db.query.matches.findMany({
      where: eq(matches.nextMatchId, matchId),
    });
    return results.map(r => this.mapToEntity(r));
  }

  async findPendingByTournament(tournamentId: string): Promise<Match[]> {
    const results = await db.query.matches.findMany({
      where: and(
        eq(matches.tournamentId, tournamentId),
        eq(matches.status, 'scheduled')
      ),
    });
    return results.map(r => this.mapToEntity(r));
  }

  async findFinishedByTournament(tournamentId: string): Promise<Match[]> {
    const results = await db.query.matches.findMany({
      where: and(
        eq(matches.tournamentId, tournamentId),
        eq(matches.status, 'finished')
      ),
    });
    return results.map(r => this.mapToEntity(r));
  }

  async save(match: Match): Promise<void> {
    const data = this.mapToDatabase(match);
    await db.insert(matches).values(data);
  }

  async saveMany(matchesList: Match[]): Promise<void> {
    const data = matchesList.map(m => this.mapToDatabase(m));
    await db.insert(matches).values(data);
  }

  async update(match: Match): Promise<void> {
    const data = this.mapToDatabase(match);
    await db.update(matches)
      .set(data)
      .where(eq(matches.id, match.id));
  }

  async delete(id: string): Promise<void> {
    await db.delete(matches).where(eq(matches.id, id));
  }

  async deleteByTournament(tournamentId: string): Promise<void> {
    await db.delete(matches).where(eq(matches.tournamentId, tournamentId));
  }

  private mapToEntity(data: typeof matches.$inferSelect): Match {
    return new Match({
      id: data.id,
      tournamentId: data.tournamentId,
      round: data.round,
      roundName: data.roundName || undefined,
      matchNumber: data.matchNumber,
      playerAId: data.playerAId || undefined,
      playerBId: data.playerBId || undefined,
      scoreA: data.scoreA,
      scoreB: data.scoreB,
      maxScore: data.maxScore,
      winnerId: data.winnerId || undefined,
      loserId: data.loserId || undefined,
      nextMatchId: data.nextMatchId || undefined,
      nextMatchPosition: data.nextMatchPosition as 'A' | 'B' | undefined,
      status: data.status as MatchStatus,
      scheduledAt: data.scheduledAt || undefined,
      startedAt: data.startedAt || undefined,
      finishedAt: data.finishedAt || undefined,
      tableNumber: data.tableNumber || undefined,
      notes: data.notes || undefined,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    });
  }

  private mapToDatabase(match: Match): typeof matches.$inferInsert {
    const data = match.toJSON();
    return {
      id: data.id,
      tournamentId: data.tournamentId,
      round: data.round,
      roundName: data.roundName,
      matchNumber: data.matchNumber,
      playerAId: data.playerAId,
      playerBId: data.playerBId,
      scoreA: data.scoreA,
      scoreB: data.scoreB,
      maxScore: data.maxScore,
      winnerId: data.winnerId,
      loserId: data.loserId,
      nextMatchId: data.nextMatchId,
      nextMatchPosition: data.nextMatchPosition,
      status: data.status,
      scheduledAt: data.scheduledAt,
      startedAt: data.startedAt,
      finishedAt: data.finishedAt,
      tableNumber: data.tableNumber,
      notes: data.notes,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };
  }
}