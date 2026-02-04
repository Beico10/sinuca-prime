/**
 * Caso de Uso: Registrar Jogador em Torneio
 * 
 * Um usuário se inscreve em um torneio.
 */

import { v4 as uuidv4 } from 'uuid';
import { Player } from '../../../domain/entities/Player';
import { TournamentRepository } from '../../../domain/repositories/TournamentRepository';
import { PlayerRepository } from '../../../domain/repositories/PlayerRepository';
import { NotFoundError, ConflictError, ValidationError } from '../../../domain/errors/DomainError';

export interface RegisterPlayerRequest {
  userId: string;
  tournamentId: string;
  externalPixReference?: string;
}

export interface RegisterPlayerResponse {
  player: {
    id: string;
    status: string;
    paymentStatus: string;
    registeredAt: Date;
  };
  message: string;
}

export class RegisterPlayerUseCase {
  constructor(
    private tournamentRepository: TournamentRepository,
    private playerRepository: PlayerRepository
  ) {}

  async execute(request: RegisterPlayerRequest): Promise<RegisterPlayerResponse> {
    // Busca o torneio
    const tournament = await this.tournamentRepository.findById(request.tournamentId);
    if (!tournament) {
      throw new NotFoundError('Torneio', request.tournamentId);
    }

    // Verifica se inscrições estão abertas
    if (!tournament.isRegistrationOpen()) {
      throw new ValidationError('Inscrições estão fechadas para este torneio');
    }

    // Verifica se já está inscrito
    const existingRegistration = await this.playerRepository.findByUserAndTournament(
      request.userId,
      request.tournamentId
    );
    if (existingRegistration) {
      throw new ConflictError('Você já está inscrito neste torneio');
    }

    // Conta jogadores confirmados
    const confirmedCount = await this.playerRepository.countConfirmedByTournament(request.tournamentId);
    
    // Verifica limite de jogadores
    if (!tournament.canAcceptMorePlayers(confirmedCount)) {
      throw new ValidationError('Torneio atingiu o limite de jogadores');
    }

    // Determina status do pagamento
    const requiresPayment = tournament.requiresExternalPayment();
    const paymentStatus = requiresPayment ? 'pending' : 'waived';
    const playerStatus = requiresPayment ? 'registered' : 'confirmed';

    // Cria a inscrição
    const player = new Player({
      id: uuidv4(),
      userId: request.userId,
      tournamentId: request.tournamentId,
      status: playerStatus,
      paymentStatus,
      externalPixReference: request.externalPixReference,
      registeredAt: new Date(),
    });

    await this.playerRepository.save(player);

    // Mensagem apropriada
    let message = 'Inscrição realizada com sucesso!';
    if (requiresPayment) {
      message = 'Inscrição realizada. Aguardando confirmação do pagamento pelo organizador.';
    }

    return {
      player: {
        id: player.id,
        status: player.status,
        paymentStatus: player.paymentStatus,
        registeredAt: player.registeredAt,
      },
      message,
    };
  }
}