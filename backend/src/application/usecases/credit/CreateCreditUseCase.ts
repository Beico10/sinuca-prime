/**
 * Caso de Uso: Criar Crédito
 * 
 * O Master cria um novo crédito que pode ser usado para criar um torneio.
 */

import { v4 as uuidv4 } from 'uuid';
import { Credit } from '../../../domain/entities/Credit';
import { CreditRepository } from '../../../domain/repositories/CreditRepository';
import { ForbiddenError, ValidationError } from '../../../domain/errors/DomainError';

export interface CreateCreditRequest {
  masterId: string;
  masterRole: string;
  expiresAt?: Date;
}

export interface CreateCreditResponse {
  credit: {
    id: string;
    status: string;
    createdAt: Date;
    expiresAt?: Date;
  };
}

export class CreateCreditUseCase {
  constructor(private creditRepository: CreditRepository) {}

  async execute(request: CreateCreditRequest): Promise<CreateCreditResponse> {
    // Verifica se é master
    if (request.masterRole !== 'master') {
      throw new ForbiddenError('Apenas master pode criar créditos');
    }

    // Valida data de expiração
    if (request.expiresAt && request.expiresAt < new Date()) {
      throw new ValidationError('Data de expiração não pode ser no passado');
    }

    // Cria o crédito
    const credit = new Credit({
      id: uuidv4(),
      status: 'available',
      createdById: request.masterId,
      createdAt: new Date(),
      expiresAt: request.expiresAt,
    });

    await this.creditRepository.save(credit);

    return {
      credit: {
        id: credit.id,
        status: credit.status,
        createdAt: credit.createdAt,
        expiresAt: credit.expiresAt,
      },
    };
  }
}