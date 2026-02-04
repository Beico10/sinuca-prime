/**
 * Implementação do UserRepository com Drizzle ORM
 * 
 * Responsável por persistir e recuperar entidades User do banco PostgreSQL.
 */

import { eq, and, count } from 'drizzle-orm';
import { db } from '../database/config';
import { users } from '../database/schemas';
import { User, UserRole } from '../../domain/entities/User';
import { UserRepository } from '../../domain/repositories/UserRepository';

export class DrizzleUserRepository implements UserRepository {
  async findById(id: string): Promise<User | null> {
    const result = await db.query.users.findFirst({
      where: eq(users.id, id),
    });
    
    if (!result) return null;
    return this.mapToEntity(result);
  }

  async findByEmail(email: string): Promise<User | null> {
    const result = await db.query.users.findFirst({
      where: eq(users.email, email),
    });
    
    if (!result) return null;
    return this.mapToEntity(result);
  }

  async findByCpf(cpf: string): Promise<User | null> {
    const result = await db.query.users.findFirst({
      where: eq(users.cpf, cpf),
    });
    
    if (!result) return null;
    return this.mapToEntity(result);
  }

  async findAll(options?: { role?: UserRole; status?: string; limit?: number; offset?: number }): Promise<User[]> {
    let query = db.select().from(users);
    
    const conditions = [];
    if (options?.role) conditions.push(eq(users.role, options.role));
    if (options?.status) conditions.push(eq(users.status, options.status as any));
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    if (options?.limit) query = query.limit(options.limit);
    if (options?.offset) query = query.offset(options.offset);
    
    const results = await query;
    return results.map(r => this.mapToEntity(r));
  }

  async save(user: User): Promise<void> {
    const data = this.mapToDatabase(user);
    await db.insert(users).values(data);
  }

  async update(user: User): Promise<void> {
    const data = this.mapToDatabase(user);
    await db.update(users)
      .set(data)
      .where(eq(users.id, user.id));
  }

  async delete(id: string): Promise<void> {
    await db.delete(users).where(eq(users.id, id));
  }

  async exists(email: string): Promise<boolean> {
    const result = await db.query.users.findFirst({
      where: eq(users.email, email),
      columns: { id: true },
    });
    return !!result;
  }

  async count(options?: { role?: UserRole }): Promise<number> {
    const result = await db.select({ count: count() })
      .from(users)
      .where(options?.role ? eq(users.role, options.role) : undefined);
    
    return result[0]?.count || 0;
  }

  // Mappers
  private mapToEntity(data: typeof users.$inferSelect): User {
    return new User({
      id: data.id,
      email: data.email,
      hashedPassword: data.hashedPassword,
      name: data.name,
      cpf: data.cpf || undefined,
      city: data.city || undefined,
      state: data.state || undefined,
      phone: data.phone || undefined,
      role: data.role as UserRole,
      status: data.status as any,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    });
  }

  private mapToDatabase(user: User): typeof users.$inferInsert {
    const data = user.toJSON();
    return {
      id: data.id,
      email: data.email,
      hashedPassword: data.hashedPassword,
      name: data.name,
      cpf: data.cpf,
      city: data.city,
      state: data.state,
      phone: data.phone,
      role: data.role,
      status: data.status,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };
  }
}