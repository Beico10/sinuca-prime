/**
 * Configuração do Banco de Dados
 * 
 * Conexão com PostgreSQL usando postgres.js e Drizzle ORM.
 * Suporta variáveis de ambiente para configuração.
 */

import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schemas from './schemas';

// Configuração da conexão PostgreSQL
const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/sinuca_tournaments';

// Cliente postgres para queries
export const client = postgres(connectionString, {
  max: 10, // pool de conexões
  idle_timeout: 20,
  connect_timeout: 10,
});

// Instância do Drizzle ORM com schemas
export const db = drizzle(client, { schema: schemas });

// Tipo do banco de dados
export type Database = typeof db;

// Função para testar conexão
export async function testConnection(): Promise<boolean> {
  try {
    const result = await client`SELECT 1 as connected`;
    return result.length > 0;
  } catch (error) {
    console.error('Database connection failed:', error);
    return false;
  }
}

// Função para fechar conexão (útil em testes)
export async function closeConnection(): Promise<void> {
  await client.end();
}