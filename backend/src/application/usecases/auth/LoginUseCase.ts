/**
 * Caso de Uso: Login
 * 
 * Autentica um usuário e cria uma sessão.
 */

import { verify } from 'oslo/password';
import { UserRepository } from '../../../domain/repositories/UserRepository';
import { createSession } from '../../../infrastructure/auth/lucia';
import { UnauthorizedError, ValidationError } from '../../../domain/errors/DomainError';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  sessionId: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
}

export class LoginUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(request: LoginRequest): Promise<LoginResponse> {
    // Validações
    if (!request.email || !request.password) {
      throw new ValidationError('Email e senha são obrigatórios');
    }

    // Busca usuário
    const user = await this.userRepository.findByEmail(request.email);
    if (!user) {
      throw new UnauthorizedError('Credenciais inválidas');
    }

    // Verifica se usuário está ativo
    if (!user.isActive()) {
      throw new UnauthorizedError('Conta suspensa ou inativa');
    }

    // Verifica senha
    const validPassword = await verify(user.toJSON().hashedPassword, request.password);
    if (!validPassword) {
      throw new UnauthorizedError('Credenciais inválidas');
    }

    // Cria sessão
    const session = await createSession(user.id);

    return {
      sessionId: session.id,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }
}