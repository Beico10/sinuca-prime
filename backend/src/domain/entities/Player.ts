/**
 * Entidade Player - Domínio Core
 * 
 * Representa a inscrição de um usuário como jogador em um torneio específico.
 * Um usuário pode ser jogador em múltiplos torneios, cada um é um Player diferente.
 */

export type PlayerStatus = 'registered' | 'confirmed' | 'eliminated' | 'champion';
export type PaymentStatus = 'pending' | 'confirmed' | 'waived';

export interface PlayerProps {
  id: string;
  userId: string;           // Referência ao usuário
  tournamentId: string;     // Referência ao torneio
  status: PlayerStatus;
  paymentStatus: PaymentStatus;
  externalPixReference?: string; // Comprovante Pix externo
  ranking?: number;         // Posição final no torneio
  notes?: string;           // Observações do organizador
  registeredAt: Date;
  confirmedAt?: Date;
  eliminatedAt?: Date;
}

export class Player {
  private readonly _id: string;
  private readonly _userId: string;
  private readonly _tournamentId: string;
  private _status: PlayerStatus;
  private _paymentStatus: PaymentStatus;
  private _externalPixReference?: string;
  private _ranking?: number;
  private _notes?: string;
  private readonly _registeredAt: Date;
  private _confirmedAt?: Date;
  private _eliminatedAt?: Date;

  constructor(props: PlayerProps) {
    this._id = props.id;
    this._userId = props.userId;
    this._tournamentId = props.tournamentId;
    this._status = props.status;
    this._paymentStatus = props.paymentStatus;
    this._externalPixReference = props.externalPixReference;
    this._ranking = props.ranking;
    this._notes = props.notes;
    this._registeredAt = props.registeredAt;
    this._confirmedAt = props.confirmedAt;
    this._eliminatedAt = props.eliminatedAt;
  }

  // Getters
  get id(): string { return this._id; }
  get userId(): string { return this._userId; }
  get tournamentId(): string { return this._tournamentId; }
  get status(): PlayerStatus { return this._status; }
  get paymentStatus(): PaymentStatus { return this._paymentStatus; }
  get externalPixReference(): string | undefined { return this._externalPixReference; }
  get ranking(): number | undefined { return this._ranking; }
  get notes(): string | undefined { return this._notes; }
  get registeredAt(): Date { return this._registeredAt; }
  get confirmedAt(): Date | undefined { return this._confirmedAt; }
  get eliminatedAt(): Date | undefined { return this._eliminatedAt; }

  // Métodos de domínio
  isActive(): boolean {
    return this._status === 'registered' || this._status === 'confirmed';
  }

  canPlay(): boolean {
    return this._status === 'confirmed';
  }

  confirmPayment(): void {
    if (this._paymentStatus === 'confirmed') {
      throw new Error('PAYMENT_ALREADY_CONFIRMED');
    }
    this._paymentStatus = 'confirmed';
    this._status = 'confirmed';
    this._confirmedAt = new Date();
  }

  markAsPaidExternally(reference: string): void {
    this._externalPixReference = reference;
    // Não confirma automaticamente - aguarda validação do organizador
  }

  eliminate(): void {
    if (this._status === 'eliminated' || this._status === 'champion') {
      throw new Error('PLAYER_ALREADY_FINISHED');
    }
    this._status = 'eliminated';
    this._eliminatedAt = new Date();
  }

  crownAsChampion(): void {
    if (this._status === 'eliminated') {
      throw new Error('PLAYER_ALREADY_ELIMINATED');
    }
    this._status = 'champion';
    this._ranking = 1;
  }

  setRanking(position: number): void {
    this._ranking = position;
  }

  addNotes(notes: string): void {
    this._notes = notes;
  }

  waivePayment(): void {
    this._paymentStatus = 'waived';
    this._status = 'confirmed';
    this._confirmedAt = new Date();
  }

  toJSON(): PlayerProps {
    return {
      id: this._id,
      userId: this._userId,
      tournamentId: this._tournamentId,
      status: this._status,
      paymentStatus: this._paymentStatus,
      externalPixReference: this._externalPixReference,
      ranking: this._ranking,
      notes: this._notes,
      registeredAt: this._registeredAt,
      confirmedAt: this._confirmedAt,
      eliminatedAt: this._eliminatedAt,
    };
  }
}