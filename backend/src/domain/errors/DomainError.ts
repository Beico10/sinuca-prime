/**
 * Erros de Domínio - Clean Architecture
 * 
 * Todos os erros de domínio devem estender DomainError
 * para permitir tratamento adequado nas camadas superiores.
 */

export class DomainError extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(message: string, code: string, statusCode: number = 400) {
    super(message);
    this.name = 'DomainError';
    this.code = code;
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, DomainError.prototype);
  }
}

export class NotFoundError extends DomainError {
  constructor(resource: string, identifier?: string) {
    super(
      `${resource}${identifier ? ` com identificador "${identifier}"` : ''} não encontrado`,
      `${resource.toUpperCase()}_NOT_FOUND`,
      404
    );
    this.name = 'NotFoundError';
  }
}

export class ValidationError extends DomainError {
  constructor(message: string, code: string = 'VALIDATION_ERROR') {
    super(message, code, 400);
    this.name = 'ValidationError';
  }
}

export class UnauthorizedError extends DomainError {
  constructor(message: string = 'Não autorizado') {
    super(message, 'UNAUTHORIZED', 401);
    this.name = 'UnauthorizedError';
  }
}

export class ForbiddenError extends DomainError {
  constructor(message: string = 'Acesso negado') {
    super(message, 'FORBIDDEN', 403);
    this.name = 'ForbiddenError';
  }
}

export class ConflictError extends DomainError {
  constructor(message: string, code: string = 'CONFLICT') {
    super(message, code, 409);
    this.name = 'ConflictError';
  }
}

// Erros específicos de domínio

export class CreditNotAvailableError extends DomainError {
  constructor() {
    super('Crédito não está disponível para uso', 'CREDIT_NOT_AVAILABLE', 409);
    this.name = 'CreditNotAvailableError';
  }
}

export class LinkNotValidError extends DomainError {
  constructor() {
    super('Link não é válido ou já foi utilizado', 'LINK_NOT_VALID', 400);
    this.name = 'LinkNotValidError';
  }
}

export class TournamentCannotBeUpdatedError extends DomainError {
  constructor() {
    super('Torneio não pode ser atualizado neste status', 'TOURNAMENT_CANNOT_BE_UPDATED', 409);
    this.name = 'TournamentCannotBeUpdatedError';
  }
}

export class RegistrationClosedError extends DomainError {
  constructor() {
    super('Inscrições estão fechadas para este torneio', 'REGISTRATION_CLOSED', 400);
    this.name = 'RegistrationClosedError';
  }
}

export class MatchNotReadyError extends DomainError {
  constructor() {
    super('Partida não está pronta para iniciar', 'MATCH_NOT_READY', 400);
    this.name = 'MatchNotReadyError';
  }
}

export class BetCannotBeCancelledError extends DomainError {
  constructor() {
    super('Palpite não pode ser cancelado', 'BET_CANNOT_BE_CANCELLED', 400);
    this.name = 'BetCannotBeCancelledError';
  }
}