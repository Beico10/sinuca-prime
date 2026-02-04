/**
 * Configuração do Lucia Auth
 * 
 * Sistema de autenticação open source para Node.js/Bun.
 * Usa sessions com cookies HTTP-only.
 */

import { Lucia, Session, User } from 'lucia';
import { DrizzlePostgreSQLAdapter } from '@lucia-auth/adapter-drizzle';
import { db } from '../database/config';
import { sessions, users } from '../database/schemas';

// Adapter do Lucia para Drizzle ORM
const adapter = new DrizzlePostgreSQLAdapter(db, sessions, users);

// Configuração do Lucia
export const lucia = new Lucia(adapter, {
  sessionCookie: {
    attributes: {
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    },
  },
  getUserAttributes: (attributes) => {
    return {
      id: attributes.id,
      email: attributes.email,
      name: attributes.name,
      role: attributes.role,
      status: attributes.status,
    };
  },
});

// Tipos estendidos
declare module 'lucia' {
  interface Register {
    Lucia: typeof lucia;
    DatabaseUserAttributes: {
      id: string;
      email: string;
      name: string;
      role: string;
      status: string;
    };
  }
}

// Tipos exportados
export type AuthSession = Session;
export type AuthUser = User;

// Helpers
export async function createSession(userId: string): Promise<Session> {
  const session = await lucia.createSession(userId, {});
  return session;
}

export async function validateSession(sessionId: string): Promise<{ user: User | null; session: Session | null }> {
  const result = await lucia.validateSession(sessionId);
  return result;
}

export async function invalidateSession(sessionId: string): Promise<void> {
  await lucia.invalidateSession(sessionId);
}

export async function invalidateAllUserSessions(userId: string): Promise<void> {
  await lucia.invalidateUserSessions(userId);
}

export function createSessionCookie(sessionId: string) {
  return lucia.createSessionCookie(sessionId);
}

export function createBlankSessionCookie() {
  return lucia.createBlankSessionCookie();
}