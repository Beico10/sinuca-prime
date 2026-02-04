/**
 * Caso de Uso: Confirmar Pagamento
 * 
 * O organizador confirma manualmente o pagamento de um jogador.
 */

import { PlayerRepository } from '../../../domain/repositories/PlayerRepository';
import { TournamentRepository } from '../../../domain/repositories/TournamentRepository';
import { NotFoundError, ForbiddenError } from '../../../domain/errors/DomainError';

export interface ConfirmPaymentRequest {
  playerId: string;
  organizerId: string;
  organizerRole: string;
  notes?: string;
}

export interface ConfirmPaymentResponse {
  player: {
    id: string;
    status: string;
    paymentStatus: string;
    confirmedAt: Date;
  };
}

export class ConfirmPaymentUseCase {
  constructor(
    private playerRepository: PlayerRepository,
    private tournamentRepository: TournamentRepository
  ) {}

  async execute(request: ConfirmPaymentRequest): Promise<ConfirmPaymentResponse> {
    // Busca o jogador
    const player = await this.playerRepository.findById(request.playerId);
    if (!player) {
      throw new NotFoundError('Jogador', request.playerId);
    }

    // Busca o torneio para verificar permissões
    const tournament = await this.tournamentRepository.findById(player.tournamentId);
    if (!tournament) {
      throw new NotFoundError('Torneio');
    }

    // Verifica permissões
    const isOwner = tournament.organizerId === request.organizerId;
    const isMaster = request.organizerRole === 'master';
    
    if (!isOwner && !isMaster) {
      throw new ForbiddenError('Apenas o organizador do torneio pode confirmar pagamentos');
    }

    // Confirma o pagamento
    player.confirmPayment();
    
    if (request.notes) {
      player.addNotes(request.notes);
    }

    await this.playerRepository.update(player);

    return {
      player: {
        id: player.id,
        status: player.status,
        paymentStatus: player.paymentStatus,
        confirmedAt: player.confirmedAt!,
      },
    };
  }
}