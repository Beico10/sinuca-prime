/**
 * Caso de Uso: Criar Torneio
 * 
 * Cria um novo torneio usando um crédito (via link resgatado).
 */

import { v4 as uuidv4 } from 'uuid';
import { Tournament, defaultFeatureFlags } from '../../../domain/entities/Tournament';
import { TournamentRepository } from '../../../domain/repositories/TournamentRepository';
import { CreditRepository } from '../../../domain/repositories/CreditRepository';
import { TournamentLinkRepository } from '../../../domain/repositories/TournamentLinkRepository';
import { ValidationError, NotFoundError, ForbiddenError } from '../../../domain/errors/DomainError';

export interface CreateTournamentRequest {
  name: string;
  description?: string;
  location: string;
  address?: string;
  startDate: Date;
  endDate?: Date;
  registrationDeadline?: Date;
  prizeText?: string;
  entryFee?: number;
  pixKey?: string;
  maxPlayers?: number;
  organizerId: string;
  organizerRole: string;
  creditId: string;
  linkToken: string;
}

export interface CreateTournamentResponse {
  tournament: {
    id: string;
    name: string;
    location: string;
    status: string;
    startDate: Date;
  };
}

export class CreateTournamentUseCase {
  constructor(
    private tournamentRepository: TournamentRepository,
    private creditRepository: CreditRepository,
    private linkRepository: TournamentLinkRepository
  ) {}

  async execute(request: CreateTournamentRequest): Promise<CreateTournamentResponse> {
    // Validações
    this.validate(request);

    // Verifica se o organizador tem permissão
    if (!['master', 'organizer'].includes(request.organizerRole)) {
      throw new ForbiddenError('Apenas organizadores podem criar torneios');
    }

    // Busca e valida o link
    const link = await this.linkRepository.findByToken(request.linkToken);
    if (!link) {
      throw new NotFoundError('Link');
    }

    if (!link.isValid()) {
      throw new ValidationError('Link inválido ou expirado');
    }

    if (link.creditId !== request.creditId) {
      throw new ValidationError('Crédito não corresponde ao link');
    }

    // Busca e valida o crédito
    const credit = await this.creditRepository.findById(request.creditId);
    if (!credit) {
      throw new NotFoundError('Crédito');
    }

    if (!credit.isAvailable()) {
      throw new ValidationError('Crédito não está disponível');
    }

    // Cria o torneio
    const tournament = new Tournament({
      id: uuidv4(),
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
      status: 'draft',
      organizerId: request.organizerId,
      creditId: request.creditId,
      featureFlags: { ...defaultFeatureFlags },
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await this.tournamentRepository.save(tournament);

    // Consome o link e o crédito
    link.use(request.organizerId);
    await this.linkRepository.update(link);

    credit.use(request.organizerId, tournament.id);
    await this.creditRepository.update(credit);

    return {
      tournament: {
        id: tournament.id,
        name: tournament.name,
        location: tournament.location,
        status: tournament.status,
        startDate: tournament.startDate,
      },
    };
  }

  private validate(request: CreateTournamentRequest): void {
    if (!request.name || request.name.trim().length < 3) {
      throw new ValidationError('Nome do torneio deve ter pelo menos 3 caracteres');
    }

    if (!request.location || request.location.trim().length < 2) {
      throw new ValidationError('Localização é obrigatória');
    }

    if (!request.startDate) {
      throw new ValidationError('Data de início é obrigatória');
    }

    if (request.startDate < new Date()) {
      throw new ValidationError('Data de início não pode ser no passado');
    }

    if (request.endDate && request.endDate < request.startDate) {
      throw new ValidationError('Data de término não pode ser antes da data de início');
    }

    if (request.registrationDeadline && request.registrationDeadline > request.startDate) {
      throw new ValidationError('Prazo de inscrição não pode ser após o início do torneio');
    }

    if (request.entryFee !== undefined && request.entryFee < 0) {
      throw new ValidationError('Valor da inscrição não pode ser negativo');
    }

    if (request.maxPlayers !== undefined && request.maxPlayers < 2) {
      throw new ValidationError('Máximo de jogadores deve ser pelo menos 2');
    }
  }
}