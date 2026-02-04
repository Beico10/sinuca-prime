import { eq, and, count } from 'drizzle-orm';
import { db } from '../database/config';
import { players } from '../database/schemas';
import { Player, PlayerStatus, PaymentStatus } from '../../domain/entities/Player';
import { PlayerRepository } from '../../domain/repositories/PlayerRepository';

export class DrizzlePlayerRepository implements PlayerRepository {
  async findById(id: string): Promise<Player | null> {
    const result = await db.query.players.findFirst({
      where: eq(players.id, id),
    });
    
    if (!result) return null;
    return this.mapToEntity(result);
  }

  async findByUserAndTournament(userId: string, tournamentId: string): Promise<Player | null> {
    const result = await db.query.players.findFirst({
      where: and(
        eq(players.userId, userId),
        eq(players.tournamentId, tournamentId)
      ),
    });
    
    if (!result) return null;
    return this.mapToEntity(result);
  }

  async findByTournament(tournamentId: string): Promise<Player[]> {
    const results = await db.query.players.findMany({
      where: eq(players.tournamentId, tournamentId),
    });
    return results.map(r => this.mapToEntity(r));
  }

  async findByUser(userId: string): Promise<Player[]> {
    const results = await db.query.players.findMany({
      where: eq(players.userId, userId),
    });
    return results.map(r => this.mapToEntity(r));
  }

  async findActiveByTournament(tournamentId: string): Promise<Player[]> {
    const results = await db.query.players.findMany({
      where: and(
        eq(players.tournamentId, tournamentId),
        eq(players.status, 'confirmed')
      ),
    });
    return results.map(r => this.mapToEntity(r));
  }

  async findConfirmedByTournament(tournamentId: string): Promise<Player[]> {
    const results = await db.query.players.findMany({
      where: and(
        eq(players.tournamentId, tournamentId),
        eq(players.status, 'confirmed')
      ),
    });
    return results.map(r => this.mapToEntity(r));
  }

  async findByStatus(status: PlayerStatus): Promise<Player[]> {
    const results = await db.query.players.findMany({
      where: eq(players.status, status),
    });
    return results.map(r => this.mapToEntity(r));
  }

  async save(player: Player): Promise<void> {
    const data = this.mapToDatabase(player);
    await db.insert(players).values(data);
  }

  async update(player: Player): Promise<void> {
    const data = this.mapToDatabase(player);
    await db.update(players)
      .set(data)
      .where(eq(players.id, player.id));
  }

  async delete(id: string): Promise<void> {
    await db.delete(players).where(eq(players.id, id));
  }

  async countByTournament(tournamentId: string): Promise<number> {
    const result = await db.select({ count: count() })
      .from(players)
      .where(eq(players.tournamentId, tournamentId));
    
    return result[0]?.count || 0;
  }

  async countConfirmedByTournament(tournamentId: string): Promise<number> {
    const result = await db.select({ count: count() })
      .from(players)
      .where(and(
        eq(players.tournamentId, tournamentId),
        eq(players.status, 'confirmed')
      ));
    
    return result[0]?.count || 0;
  }

  private mapToEntity(data: typeof players.$inferSelect): Player {
    return new Player({
      id: data.id,
      userId: data.userId,
      tournamentId: data.tournamentId,
      status: data.status as PlayerStatus,
      paymentStatus: data.paymentStatus as PaymentStatus,
      externalPixReference: data.externalPixReference || undefined,
      ranking: data.ranking || undefined,
      notes: data.notes || undefined,
      registeredAt: data.registeredAt,
      confirmedAt: data.confirmedAt || undefined,
      eliminatedAt: data.eliminatedAt || undefined,
    });
  }

  private mapToDatabase(player: Player): typeof players.$inferInsert {
    const data = player.toJSON();
    return {
      id: data.id,
      userId: data.userId,
      tournamentId: data.tournamentId,
      status: data.status,
      paymentStatus: data.paymentStatus,
      externalPixReference: data.externalPixReference,
      ranking: data.ranking,
      notes: data.notes,
      registeredAt: data.registeredAt,
      confirmedAt: data.confirmedAt,
      eliminatedAt: data.eliminatedAt,
    };
  }
}