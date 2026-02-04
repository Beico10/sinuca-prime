/**
 * Middleware de Autenticação
 * 
 * Valida sessão do usuário e adiciona informações ao contexto.
 */

import { MiddlewareHandler } from 'hono';
import { getCookie } from 'hono/cookie';
import { validateSession } from '../../../infrastructure/auth/lucia';
import { UnauthorizedError } from '../../../domain/errors/DomainError';

// Estende o contexto do Hono
declare module 'hono' {
  interface ContextVariableMap {
    user: {
      id: string;
      email: string;
      name: string;
      role: string;
    } | null;
    session: {
      id: string;
      userId: string;
      expiresAt: Date;
    } | null;
  }
}

export const authMiddleware: MiddlewareHandler = async (c, next) => {
  const sessionId = getCookie(c, 'auth_session');

  if (!sessionId) {
    c.set('user', null);
    c.set('session', null);
    return next();
  }

  const { user, session } = await validateSession(sessionId);

  if (!session) {
    // Session inválida, limpa cookie
    c.header('Set-Cookie', 'auth_session=; Max-Age=0; Path=/; HttpOnly; SameSite=Lax');
  }

  c.set('user', user);
  c.set('session', session);
  
  return next();
};

export const requireAuth: MiddlewareHandler = async (c, next) => {
  const user = c.get('user');
  
  if (!user) {
    throw new UnauthorizedError('Autenticação necessária');
  }
  
  return next();
};

export const requireRole = (...roles: string[]): MiddlewareHandler => {
  return async (c, next) => {
    const user = c.get('user');
    
    if (!user) {
      throw new UnauthorizedError('Autenticação necessária');
    }
    
    if (!roles.includes(user.role)) {
      throw new UnauthorizedError('Permissão insuficiente');
    }
    
    return next();
  };
};