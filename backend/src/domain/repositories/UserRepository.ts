/**
 * Interface UserRepository - Contrato de acesso a dados
 * 
 * Define as operações que podem ser realizadas com a entidade User,
 * sem especificar a implementação (banco de dados específico).
 */

import { User, UserRole } from '../entities/User';

export interface UserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findByCpf(cpf: string): Promise<User | null>;
  findAll(options?: {
    role?: UserRole;
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<User[]>;
  save(user: User): Promise<void>;
  update(user: User): Promise<void>;
  delete(id: string): Promise<void>;
  exists(email: string): Promise<boolean>;
  count(options?: { role?: UserRole }): Promise<number>;
}