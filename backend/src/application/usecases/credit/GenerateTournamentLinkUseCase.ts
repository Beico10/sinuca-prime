/**
 * Caso de Uso: Gerar Link de Torneio
 * 
 * O Master gera um link único associado a um crédito.
 * O link pode ser enviado para um organizador.
 */

import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';
import { TournamentLink } from '../../../domain/entities/TournamentLink';
import { CreditRepository } from '../../../domain/repositories/CreditRepository';
import { TournamentLinkRepository } from '../../../domain/repositories/TournamentLinkRepository';
import { ForbiddenError, NotFoundError, ConflictError } from '../../../domain/errors/DomainError';

export interface GenerateTournamentLinkRequest {
  masterId: string;
  masterRole: string;
  creditId: string;
  expiresAt?: Date;
}

export interface GenerateTournamentLinkResponse {
  link: {
    id: string;
    token: string;
    creditId: string;
    status: string;
    expiresAt?: Date;
    url: string;
  };
}

export class GenerateTournamentLinkUseCase {
  constructor(
    private creditRepository: CreditRepository,
    private linkRepository: TournamentLinkRepository
  ) {}

  async execute(request: GenerateTournamentLinkRequest): Promise<GenerateTournamentLinkResponse> {
    // Verifica se é master
    if (request.masterRole !== 'master') {
      throw new ForbiddenError('Apenas master pode gerar links');
    }

    // Verifica se o crédito existe e está disponível
    const credit = await this.creditRepository.findById(request.creditId);
    if (!credit) {
      throw new NotFoundError('Crédito', request.creditId);
    }

    if (!credit.isAvailable()) {
      throw new ConflictError('Crédito não está disponível');
    }

    // Verifica se já existe link para este crédito
    const existingLink = await this.linkRepository.findByCreditId(request.creditId);
    if (existingLink) {
      throw new ConflictError('Já existe um link para este crédito');
    }

    // Gera token único
    const token = crypto.randomBytes(32).toString('hex');

    // Cria o link
    const link = new TournamentLink({
      id: uuidv4(),
      token,
      creditId: request.creditId,
      status: 'active',
      expiresAt: request.expiresAt,
      createdById: request.masterId,
      createdAt: new Date(),
    });

    await this.linkRepository.save(link);

    // Gera URL completa
    const baseUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

    return {
      link: {
        id: link.id,
        token: link.token,
        creditId: link.creditId,
        status: link.status,
        expiresAt: link.expiresAt,
        url: link.getLinkUrl(baseUrl),
      },
    };
  }
}