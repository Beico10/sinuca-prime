/**
 * Entidade Tournament - Domínio Core
 * 
 * Representa um torneio de sinuca completo com todas as configurações,
 * feature flags e regras de negócio.
 */

export type TournamentStatus = 'draft' | 'active' | 'in_progress' | 'finished' | 'cancelled';

export interface TournamentFeatureFlags {
  paymentEnabled: boolean;           // Pagamentos ativos
  challengeEnabled: boolean;         // Sistema de desafios
  betsWithMoney: boolean;           // Apostas com dinheiro real
  whatsappEnabled: boolean;         // Integração WhatsApp
  registrationExternalPayment: boolean; // Pix externo para inscrições
  publicPredictions: boolean;       // Palpites públicos habilitados
}

export interface TournamentProps {
  id: string;
  name: string;
  description?: string;
  location: string;
  address?: string;
  startDate: Date;
  endDate?: Date;
  registrationDeadline?: Date;
  prizeText?: string;
  entryFee?: number;                // Valor da inscrição
  pixKey?: string;                  // Chave Pix para pagamento externo
  maxPlayers?: number;
  status: TournamentStatus;
  organizerId: string;
  creditId: string;                 // Crédito usado para criar
  featureFlags: TournamentFeatureFlags;
  createdAt: Date;
  updatedAt: Date;
}

export class Tournament {
  private readonly _id: string;
  private _name: string;
  private _description?: string;
  private _location: string;
  private _address?: string;
  private _startDate: Date;
  private _endDate?: Date;
  private _registrationDeadline?: Date;
  private _prizeText?: string;
  private _entryFee?: number;
  private _pixKey?: string;
  private _maxPlayers?: number;
  private _status: TournamentStatus;
  private readonly _organizerId: string;
  private readonly _creditId: string;
  private _featureFlags: TournamentFeatureFlags;
  private readonly _createdAt: Date;
  private _updatedAt: Date;

  constructor(props: TournamentProps) {
    this._id = props.id;
    this._name = props.name;
    this._description = props.description;
    this._location = props.location;
    this._address = props.address;
    this._startDate = props.startDate;
    this._endDate = props.endDate;
    this._registrationDeadline = props.registrationDeadline;
    this._prizeText = props.prizeText;
    this._entryFee = props.entryFee;
    this._pixKey = props.pixKey;
    this._maxPlayers = props.maxPlayers;
    this._status = props.status;
    this._organizerId = props.organizerId;
    this._creditId = props.creditId;
    this._featureFlags = props.featureFlags;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  // Getters
  get id(): string { return this._id; }
  get name(): string { return this._name; }
  get description(): string | undefined { return this._description; }
  get location(): string { return this._location; }
  get address(): string | undefined { return this._address; }
  get startDate(): Date { return this._startDate; }
  get endDate(): Date | undefined { return this._endDate; }
  get registrationDeadline(): Date | undefined { return this._registrationDeadline; }
  get prizeText(): string | undefined { return this._prizeText; }
  get entryFee(): number | undefined { return this._entryFee; }
  get pixKey(): string | undefined { return this._pixKey; }
  get maxPlayers(): number | undefined { return this._maxPlayers; }
  get status(): TournamentStatus { return this._status; }
  get organizerId(): string { return this._organizerId; }
  get creditId(): string { return this._creditId; }
  get featureFlags(): TournamentFeatureFlags { return { ...this._featureFlags }; }
  get createdAt(): Date { return this._createdAt; }
  get updatedAt(): Date { return this._updatedAt; }

  // Métodos de domínio
  isRegistrationOpen(): boolean {
    if (this._status !== 'active') return false;
    if (this._registrationDeadline && new Date() > this._registrationDeadline) {
      return false;
    }
    return true;
  }

  canAcceptMorePlayers(currentPlayerCount: number): boolean {
    if (!this._maxPlayers) return true;
    return currentPlayerCount < this._maxPlayers;
  }

  activate(): void {
    if (this._status !== 'draft') {
      throw new Error('TOURNAMENT_NOT_DRAFT');
    }
    this._status = 'active';
    this._updatedAt = new Date();
  }

  start(): void {
    if (this._status !== 'active') {
      throw new Error('TOURNAMENT_NOT_ACTIVE');
    }
    this._status = 'in_progress';
    this._updatedAt = new Date();
  }

  finish(): void {
    if (this._status !== 'in_progress') {
      throw new Error('TOURNAMENT_NOT_IN_PROGRESS');
    }
    this._status = 'finished';
    this._updatedAt = new Date();
  }

  cancel(): void {
    if (this._status === 'finished' || this._status === 'cancelled') {
      throw new Error('TOURNAMENT_CANNOT_BE_CANCELLED');
    }
    this._status = 'cancelled';
    this._updatedAt = new Date();
  }

  updateInfo(updates: Partial<Omit<TournamentProps, 'id' | 'organizerId' | 'creditId' | 'createdAt'>>): void {
    if (this._status === 'finished' || this._status === 'cancelled') {
      throw new Error('TOURNAMENT_CANNOT_BE_UPDATED');
    }

    if (updates.name) this._name = updates.name;
    if (updates.description !== undefined) this._description = updates.description;
    if (updates.location) this._location = updates.location;
    if (updates.address !== undefined) this._address = updates.address;
    if (updates.startDate) this._startDate = updates.startDate;
    if (updates.endDate !== undefined) this._endDate = updates.endDate;
    if (updates.registrationDeadline !== undefined) this._registrationDeadline = updates.registrationDeadline;
    if (updates.prizeText !== undefined) this._prizeText = updates.prizeText;
    if (updates.entryFee !== undefined) this._entryFee = updates.entryFee;
    if (updates.pixKey !== undefined) this._pixKey = updates.pixKey;
    if (updates.maxPlayers !== undefined) this._maxPlayers = updates.maxPlayers;
    
    this._updatedAt = new Date();
  }

  updateFeatureFlags(flags: Partial<TournamentFeatureFlags>): void {
    this._featureFlags = { ...this._featureFlags, ...flags };
    this._updatedAt = new Date();
  }

  isFeatureEnabled(feature: keyof TournamentFeatureFlags): boolean {
    return this._featureFlags[feature] === true;
  }

  requiresExternalPayment(): boolean {
    return this._featureFlags.registrationExternalPayment === true && this._entryFee !== undefined && this._entryFee > 0;
  }

  toJSON(): TournamentProps {
    return {
      id: this._id,
      name: this._name,
      description: this._description,
      location: this._location,
      address: this._address,
      startDate: this._startDate,
      endDate: this._endDate,
      registrationDeadline: this._registrationDeadline,
      prizeText: this._prizeText,
      entryFee: this._entryFee,
      pixKey: this._pixKey,
      maxPlayers: this._maxPlayers,
      status: this._status,
      organizerId: this._organizerId,
      creditId: this._creditId,
      featureFlags: { ...this._featureFlags },
      createdAt: this._createdAt,
      updatedAt: this._updatedAt,
    };
  }
}