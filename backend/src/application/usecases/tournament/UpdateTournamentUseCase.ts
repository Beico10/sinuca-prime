/**
 * Caso de Uso: Atualizar Torneio
 * 
 * Atualiza informações de um torneio existente.
 */

import { TournamentRepository } from '../../../domain/repositories/TournamentRepository';
import { NotFoundError, ForbiddenError, ValidationError } from '../../../domain/errors/DomainError';

export interface UpdateTournamentRequest {
  tournamentId: string;
  userId: string;
  userRole: string;
  name?: string;
  description?: string;
  location?: string;
  address?: string;
  startDate?: Date;
  endDate?: Date;
  registrationDeadline?: Date;
  prizeText?: string;
  entryFee?: number;
  pixKey?: string;
  maxPlayers?: number;
}

export interface UpdateTournamentResponse {
  tournament: {
    id: string;
    name: string;
    status: string;
    updatedAt: Date;
  };
}

export class UpdateTournamentUseCase {
  constructor(private tournamentRepository: TournamentRepository) {}

  async execute(request: UpdateTournamentRequest): Promise<UpdateTournamentResponse> {
    // Busca o torneio
    const tournament = await this.tournamentRepository.findById(request.tournamentId);
    if (!tournament) {
      throw new NotFoundError('Torneio', request.tournamentId);
    }

    // Verifica permissões
    const isOwner = tournament.organizerId === request.userId;
    const isMaster = request.userRole === 'master';
    
    if (!isOwner && !isMaster) {
      throw new ForbiddenError('Apenas o organizador ou master pode atualizar o torneio');
    }

    // Validações
    if (request.name !== undefined && request.name.trim().length < 3) {
      throw new ValidationError('Nome deve ter pelo menos 3 caracteres');
    }

    if (request.startDate && request.startDate < new Date()) {
      throw new ValidationError('Data de início não pode ser no passado');
    }

    if (request.endDate && request.startDate && request.endDate < request.startDate) {
      throw new ValidationError('Data de término não pode ser antes da data de início');
    }

    // Atualiza
    tournament.updateInfo({
      name: request.name,
      description: request.description,
      location: request.location,
      address: request.address,
      startDate: request.startDate,
      endDate: request.endDate,
      registrationDeadline: request.registrationDeadline,
      prizeText: request.prizeText,
      entryFee: request.entryFee,
      pixKey: request.pixKey,
      maxPlayers: request.maxPlayers,
    });

    await this.tournamentRepository.update(tournament);

    return {
      tournament: {
        id: tournament.id,
        name: tournament.name,
        status: tournament.status,
        updatedAt: tournament.updatedAt,
      },
    };
  }
}