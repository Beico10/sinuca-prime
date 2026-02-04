/**
 * Caso de Uso: Registrar Usuário
 * 
 * Cria um novo usuário na plataforma com validações de negócio.
 */

import { hash } from 'oslo/password';
import { v4 as uuidv4 } from 'uuid';
import { User } from '../../../domain/entities/User';
import { UserRepository } from '../../../domain/repositories/UserRepository';
import { ConflictError, ValidationError } from '../../../domain/errors/DomainError';

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  cpf?: string;
  city?: string;
  state?: string;
  phone?: string;
}

export interface RegisterResponse {
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
}

export class RegisterUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(request: RegisterRequest): Promise<RegisterResponse> {
    // Validações
    this.validate(request);

    // Verifica se email já existe
    const exists = await this.userRepository.exists(request.email);
    if (exists) {
      throw new ConflictError('Email já cadastrado', 'EMAIL_ALREADY_EXISTS');
    }

    // Verifica CPF se fornecido
    if (request.cpf) {
      const existingCpf = await this.userRepository.findByCpf(request.cpf);
      if (existingCpf) {
        throw new ConflictError('CPF já cadastrado', 'CPF_ALREADY_EXISTS');
      }
    }

    // Hash da senha
    const hashedPassword = await hash(request.password);

    // Cria o usuário
    const user = new User({
      id: uuidv4(),
      email: request.email,
      hashedPassword,
      name: request.name,
      cpf: request.cpf,
      city: request.city,
      state: request.state,
      phone: request.phone,
      role: 'player', // Todos começam como player
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await this.userRepository.save(user);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }

  private validate(request: RegisterRequest): void {
    if (!request.email || !request.email.includes('@')) {
      throw new ValidationError('Email inválido', 'INVALID_EMAIL');
    }

    if (!request.password || request.password.length < 6) {
      throw new ValidationError('Senha deve ter pelo menos 6 caracteres', 'INVALID_PASSWORD');
    }

    if (!request.name || request.name.trim().length < 2) {
      throw new ValidationError('Nome deve ter pelo menos 2 caracteres', 'INVALID_NAME');
    }

    if (request.cpf && !this.isValidCPF(request.cpf)) {
      throw new ValidationError('CPF inválido', 'INVALID_CPF');
    }
  }

  private isValidCPF(cpf: string): boolean {
    // Remove caracteres não numéricos
    const cleanCPF = cpf.replace(/\D/g, '');
    
    if (cleanCPF.length !== 11) return false;
    
    // Verifica CPFs com dígitos repetidos
    if (/^(\d)\1{10}$/.test(cleanCPF)) return false;
    
    // Validação dos dígitos verificadores
    let sum = 0;
    let remainder;
    
    for (let i = 1; i <= 9; i++) {
      sum += parseInt(cleanCPF.substring(i - 1, i)) * (11 - i);
    }
    
    remainder = (sum * 10) % 11;
    if (remainder === 10 || remainder === 11) remainder = 0;
    if (remainder !== parseInt(cleanCPF.substring(9, 10))) return false;
    
    sum = 0;
    for (let i = 1; i <= 10; i++) {
      sum += parseInt(cleanCPF.substring(i - 1, i)) * (12 - i);
    }
    
    remainder = (sum * 10) % 11;
    if (remainder === 10 || remainder === 11) remainder = 0;
    if (remainder !== parseInt(cleanCPF.substring(10, 11))) return false;
    
    return true;
  }
}