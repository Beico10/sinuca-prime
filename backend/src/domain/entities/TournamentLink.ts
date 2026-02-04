/**
 * Entidade TournamentLink - Domínio Core
 * 
 * Representa um link único gerado pelo Master para distribuir créditos.
 * Cada link pode ser usado apenas uma vez e pode ter data de expiração.
 */

export type TournamentLinkStatus = 'active' | 'used' | 'expired';

export interface TournamentLinkProps {
  id: string;
  token: string;        // Token único do link
  creditId: string;     // Crédito associado
  status: TournamentLinkStatus;
  expiresAt?: Date;     // Data de expiração opcional
  usedAt?: Date;
  usedById?: string;    // Organizador que usou
  createdById: string;  // Master que criou
  createdAt: Date;
}

export class TournamentLink {
  private readonly _id: string;
  private readonly _token: string;
  private readonly _creditId: string;
  private _status: TournamentLinkStatus;
  private _expiresAt?: Date;
  private _usedAt?: Date;
  private _usedById?: string;
  private readonly _createdById: string;
  private readonly _createdAt: Date;

  constructor(props: TournamentLinkProps) {
    this._id = props.id;
    this._token = props.token;
    this._creditId = props.creditId;
    this._status = props.status;
    this._expiresAt = props.expiresAt;
    this._usedAt = props.usedAt;
    this._usedById = props.usedById;
    this._createdById = props.createdById;
    this._createdAt = props.createdAt;
  }

  // Getters
  get id(): string { return this._id; }
  get token(): string { return this._token; }
  get creditId(): string { return this._creditId; }
  get status(): TournamentLinkStatus { return this._status; }
  get expiresAt(): Date | undefined { return this._expiresAt; }
  get usedAt(): Date | undefined { return this._usedAt; }
  get usedById(): string | undefined { return this._usedById; }
  get createdById(): string { return this._createdById; }
  get createdAt(): Date { return this._createdAt; }

  // Métodos de domínio
  isValid(): boolean {
    if (this._status !== 'active') return false;
    
    if (this._expiresAt && new Date() > this._expiresAt) {
      this._status = 'expired';
      return false;
    }
    
    return true;
  }

  use(organizerId: string): void {
    if (!this.isValid()) {
      throw new Error('LINK_NOT_VALID');
    }
    
    this._status = 'used';
    this._usedAt = new Date();
    this._usedById = organizerId;
  }

  expire(): void {
    if (this._status === 'active') {
      this._status = 'expired';
    }
  }

  getLinkUrl(baseUrl: string): string {
    return `${baseUrl}/redeem/${this._token}`;
  }

  toJSON(): TournamentLinkProps {
    return {
      id: this._id,
      token: this._token,
      creditId: this._creditId,
      status: this._status,
      expiresAt: this._expiresAt,
      usedAt: this._usedAt,
      usedById: this._usedById,
      createdById: this._createdById,
      createdAt: this._createdAt,
    };
  }
}