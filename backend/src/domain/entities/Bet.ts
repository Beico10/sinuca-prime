/**
 * Entidade Bet - Domínio Core
 * 
 * Representa um palpite feito por um usuário.
 * Pode ser palpite em uma partida específica ou campeão do torneio.
 */

export type BetType = 'match_winner' | 'tournament_champion';
export type BetStatus = 'active' | 'won' | 'lost' | 'cancelled';

export interface BetProps {
  id: string;
  userId: string;
  tournamentId: string;
  matchId?: string;         // null se for palpite de campeão
  betType: BetType;
  selectedPlayerId: string; // Jogador palpitado
  status: BetStatus;
  points?: number;          // Pontos ganhos (se houver sistema)
  createdAt: Date;
  resolvedAt?: Date;
}

export class Bet {
  private readonly _id: string;
  private readonly _userId: string;
  private readonly _tournamentId: string;
  private readonly _matchId?: string;
  private readonly _betType: BetType;
  private readonly _selectedPlayerId: string;
  private _status: BetStatus;
  private _points?: number;
  private readonly _createdAt: Date;
  private _resolvedAt?: Date;

  constructor(props: BetProps) {
    this._id = props.id;
    this._userId = props.userId;
    this._tournamentId = props.tournamentId;
    this._matchId = props.matchId;
    this._betType = props.betType;
    this._selectedPlayerId = props.selectedPlayerId;
    this._status = props.status;
    this._points = props.points;
    this._createdAt = props.createdAt;
    this._resolvedAt = props.resolvedAt;
  }

  // Getters
  get id(): string { return this._id; }
  get userId(): string { return this._userId; }
  get tournamentId(): string { return this._tournamentId; }
  get matchId(): string | undefined { return this._matchId; }
  get betType(): BetType { return this._betType; }
  get selectedPlayerId(): string { return this._selectedPlayerId; }
  get status(): BetStatus { return this._status; }
  get points(): number | undefined { return this._points; }
  get createdAt(): Date { return this._createdAt; }
  get resolvedAt(): Date | undefined { return this._resolvedAt; }

  // Métodos de domínio
  isActive(): boolean {
    return this._status === 'active';
  }

  canBeCancelled(): boolean {
    // Só pode cancelar se ainda estiver ativo e a partida não começou
    return this._status === 'active';
  }

  cancel(): void {
    if (!this.canBeCancelled()) {
      throw new Error('BET_CANNOT_BE_CANCELLED');
    }
    this._status = 'cancelled';
    this._resolvedAt = new Date();
  }

  resolve(winnerId: string): void {
    if (this._status !== 'active') {
      throw new Error('BET_NOT_ACTIVE');
    }

    if (this._selectedPlayerId === winnerId) {
      this._status = 'won';
      this._points = this.calculatePoints();
    } else {
      this._status = 'lost';
      this._points = 0;
    }
    
    this._resolvedAt = new Date();
  }

  resolveTournamentChampion(championId: string): void {
    if (this._betType !== 'tournament_champion') {
      throw new Error('NOT_TOURNAMENT_CHAMPION_BET');
    }
    
    this.resolve(championId);
  }

  private calculatePoints(): number {
    // Sistema de pontuação básico
    // Pode ser expandido para considerar odds, rodada, etc
    if (this._betType === 'match_winner') {
      return 10; // Pontos por acertar vencedor da partida
    } else if (this._betType === 'tournament_champion') {
      return 100; // Pontos por acertar campeão
    }
    return 0;
  }

  isWinner(): boolean {
    return this._status === 'won';
  }

  isLoser(): boolean {
    return this._status === 'lost';
  }

  isStillAlive(tournamentWinnerId?: string): boolean {
    if (this._status !== 'active') return false;
    
    // Se o torneio acabou e não ganhou, perdeu
    if (tournamentWinnerId && this._betType === 'tournament_champion') {
      return this._selectedPlayerId === tournamentWinnerId;
    }
    
    return true;
  }

  toJSON(): BetProps {
    return {
      id: this._id,
      userId: this._userId,
      tournamentId: this._tournamentId,
      matchId: this._matchId,
      betType: this._betType,
      selectedPlayerId: this._selectedPlayerId,
      status: this._status,
      points: this._points,
      createdAt: this._createdAt,
      resolvedAt: this._resolvedAt,
    };
  }
}