/**
 * Rotas de Autenticação
 */

import { Hono } from 'hono';
import { setCookie, deleteCookie } from 'hono/cookie';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { RegisterUseCase } from '../../../application/usecases/auth/RegisterUseCase';
import { LoginUseCase } from '../../../application/usecases/auth/LoginUseCase';
import { DrizzleUserRepository } from '../../../infrastructure/repositories/DrizzleUserRepository';
import { createSessionCookie, createBlankSessionCookie, invalidateSession } from '../../../infrastructure/auth/lucia';
import { requireAuth } from '../middleware/auth';

const app = new Hono();
const userRepository = new DrizzleUserRepository();

// Schemas de validação
const registerSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  cpf: z.string().optional(),
  city: z.string().optional(),
  state: z.string().length(2, 'Estado deve ter 2 caracteres').optional(),
  phone: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'Senha é obrigatória'),
});

// POST /auth/register - Registra novo usuário
app.post('/register', zValidator('json', registerSchema), async (c) => {
  const data = c.req.valid('json');
  
  const useCase = new RegisterUseCase(userRepository);
  const result = await useCase.execute(data);
  
  return c.json({
    success: true,
    data: result,
  }, 201);
});

// POST /auth/login - Login
app.post('/login', zValidator('json', loginSchema), async (c) => {
  const data = c.req.valid('json');
  
  const useCase = new LoginUseCase(userRepository);
  const result = await useCase.execute(data);
  
  // Set cookie
  const sessionCookie = createSessionCookie(result.sessionId);
  setCookie(c, sessionCookie.name, sessionCookie.value, {
    path: sessionCookie.attributes.path,
    maxAge: sessionCookie.attributes.maxAge,
    httpOnly: sessionCookie.attributes.httpOnly,
    secure: sessionCookie.attributes.secure,
    sameSite: sessionCookie.attributes.sameSite as any,
  });
  
  return c.json({
    success: true,
    data: {
      user: result.user,
    },
  });
});

// POST /auth/logout - Logout
app.post('/logout', requireAuth, async (c) => {
  const session = c.get('session');
  
  if (session) {
    await invalidateSession(session.id);
  }
  
  // Clear cookie
  const blankCookie = createBlankSessionCookie();
  setCookie(c, blankCookie.name, blankCookie.value, {
    path: blankCookie.attributes.path,
    maxAge: blankCookie.attributes.maxAge,
    httpOnly: blankCookie.attributes.httpOnly,
    secure: blankCookie.attributes.secure,
    sameSite: blankCookie.attributes.sameSite as any,
  });
  
  return c.json({
    success: true,
    message: 'Logout realizado com sucesso',
  });
});

// GET /auth/me - Retorna usuário atual
app.get('/me', requireAuth, async (c) => {
  const user = c.get('user');
  
  return c.json({
    success: true,
    data: { user },
  });
});

export default app;