/**
 * Middleware de Tratamento de Erros
 * 
 * Captura erros e retorna respostas padronizadas.
 */

import { MiddlewareHandler } from 'hono';
import { DomainError } from '../../../domain/errors/DomainError';

export const errorHandler: MiddlewareHandler = async (c, next) => {
  try {
    await next();
  } catch (error) {
    console.error('Error:', error);

    // Erros de domínio
    if (error instanceof DomainError) {
      return c.json({
        success: false,
        error: {
          code: error.code,
          message: error.message,
        },
      }, error.statusCode as any);
    }

    // Erros de validação do Zod
    if (error instanceof Error && error.name === 'ZodError') {
      return c.json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Dados inválidos',
          details: (error as any).errors,
        },
      }, 400);
    }

    // Erro genérico
    return c.json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: process.env.NODE_ENV === 'production' 
          ? 'Erro interno do servidor' 
          : error instanceof Error ? error.message : 'Erro desconhecido',
      },
    }, 500);
  }
};