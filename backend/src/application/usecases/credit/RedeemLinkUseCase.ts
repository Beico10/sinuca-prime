/**
 * Caso de Uso: Resgatar Link
 * 
 * O organizador resgata um link para usar o crédito e criar um torneio.
 */

import { TournamentLink } from '../../../domain/entities/TournamentLink';
import { CreditRepository } from '../../../domain/repositories/CreditRepository';
import { TournamentLinkRepository } from '../../../domain/repositories/TournamentLinkRepository';
import { NotFoundError, LinkNotValidError, ConflictError } from '../../../domain/errors/DomainError';

export interface RedeemLinkRequest {
  token: string;
  userId: string;
  userRole: string;
}

export interface RedeemLinkResponse {
  link: {
    id: string;
    creditId: string;
    status: string;
  };
  canCreateTournament: boolean;
}

export class RedeemLinkUseCase {
  constructor(
    private creditRepository: CreditRepository,
    private linkRepository: TournamentLinkRepository
  ) {}

  async execute(request: RedeemLinkRequest): Promise<RedeemLinkResponse> {
    // Busca o link pelo token
    const link = await this.linkRepository.findByToken(request.token);
    if (!link) {
      throw new NotFoundError('Link');
    }

    // Verifica se o link é válido
    if (!link.isValid()) {
      throw new LinkNotValidError();
    }

    // Verifica se o crédito ainda está disponível
    const credit = await this.creditRepository.findById(link.creditId);
    if (!credit) {
      throw new NotFoundError('Crédito');
    }

    if (!credit.isAvailable()) {
      throw new LinkNotValidError();
    }

    // Verifica se o usuário já usou algum link (um organizador só pode ter um torneio ativo por vez)
    // Esta regra pode ser ajustada conforme necessário

    return {
      link: {
        id: link.id,
        creditId: link.creditId,
        status: link.status,
      },
      canCreateTournament: true,
    };
  }

  async consumeLink(link: TournamentLink, userId: string, tournamentId: string): Promise<void> {
    // Consome o link
    link.use(userId);
    await this.linkRepository.update(link);

    // Consome o crédito
    const credit = await this.creditRepository.findById(link.creditId);
    if (credit) {
      credit.use(userId, tournamentId);
      await this.creditRepository.update(credit);
    }
  }
}