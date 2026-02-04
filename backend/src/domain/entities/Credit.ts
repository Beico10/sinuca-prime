/**
 * Entidade Credit - Domínio Core
 * 
 * Representa um crédito de torneio que pode ser consumido por um organizador.
 * O Master cria créditos e gera links únicos para distribuir.
 */

export type CreditStatus = 'available' | 'used' | 'expired';

export interface CreditProps {
  id: string;
  status: CreditStatus;
  createdById: string; // Master que criou
  usedById?: string;   // Organizador que usou
  usedAt?: Date;
  tournamentId?: string; // Torneio criado com este crédito
  createdAt: Date;
  expiresAt?: Date;
}

export class Credit {
  private readonly _id: string;
  private _status: CreditStatus;
  private readonly _createdById: string;
  private _usedById?: string;
  private _usedAt?: Date;
  private _tournamentId?: string;
  private readonly _createdAt: Date;
  private _expiresAt?: Date;

  constructor(props: CreditProps) {
    this._id = props.id;
    this._status = props.status;
    this._createdById = props.createdById;
    this._usedById = props.usedById;
    this._usedAt = props.usedAt;
    this._tournamentId = props.tournamentId;
    this._createdAt = props.createdAt;
    this._expiresAt = props.expiresAt;
  }

  // Getters
  get id(): string { return this._id; }
  get status(): CreditStatus { return this._status; }
  get createdById(): string { return this._createdById; }
  get usedById(): string | undefined { return this._usedById; }
  get usedAt(): Date | undefined { return this._usedAt; }
  get tournamentId(): string | undefined { return this._tournamentId; }
  get createdAt(): Date { return this._createdAt; }
  get expiresAt(): Date | undefined { return this._expiresAt; }

  // Métodos de domínio
  isAvailable(): boolean {
    if (this._status !== 'available') return false;
    if (this._expiresAt && new Date() > this._expiresAt) {
      this._status = 'expired';
      return false;
    }
    return true;
  }

  use(organizerId: string, tournamentId: string): void {
    if (!this.isAvailable()) {
      throw new Error('CREDIT_NOT_AVAILABLE');
    }
    
    this._status = 'used';
    this._usedById = organizerId;
    this._usedAt = new Date();
    this._tournamentId = tournamentId;
  }

  expire(): void {
    if (this._status === 'available') {
      this._status = 'expired';
    }
  }

  canBeUsed(): boolean {
    return this.isAvailable();
  }

  toJSON(): CreditProps {
    return {
      id: this._id,
      status: this._status,
      createdById: this._createdById,
      usedById: this._usedById,
      usedAt: this._usedAt,
      tournamentId: this._tournamentId,
      createdAt: this._createdAt,
      expiresAt: this._expiresAt,
    };
  }
}