/**
 * Entidade Match - Domínio Core
 * 
 * Representa uma partida entre dois jogadores em um torneio.
 * Controla o placar, rodada, e avanço automático do vencedor.
 */

export type MatchStatus = 'scheduled' | 'in_progress' | 'finished' | 'cancelled' | 'walkover';

export interface MatchProps {
  id: string;
  tournamentId: string;
  round: number;            // Rodada (1 = primeira, etc)
  roundName?: string;       // Nome da rodada ("Oitavas", "Quartas", etc)
  matchNumber: number;      // Número da partida na rodada
  playerAId?: string;       // Jogador A
  playerBId?: string;       // Jogador B
  scoreA: number;
  scoreB: number;
  maxScore: number;         // Pontuação máxima (ex: 10)
  winnerId?: string;        // Vencedor
  loserId?: string;         // Perdedor
  nextMatchId?: string;     // Próxima partida (para chaveamento)
  nextMatchPosition?: 'A' | 'B'; // Posição na próxima partida
  status: MatchStatus;
  scheduledAt?: Date;       // Data/hora agendada
  startedAt?: Date;
  finishedAt?: Date;
  tableNumber?: number;     // Mesa de jogo
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export class Match {
  private readonly _id: string;
  private readonly _tournamentId: string;
  private readonly _round: number;
  private _roundName?: string;
  private readonly _matchNumber: number;
  private _playerAId?: string;
  private _playerBId?: string;
  private _scoreA: number;
  private _scoreB: number;
  private readonly _maxScore: number;
  private _winnerId?: string;
  private _loserId?: string;
  private _nextMatchId?: string;
  private _nextMatchPosition?: 'A' | 'B';
  private _status: MatchStatus;
  private _scheduledAt?: Date;
  private _startedAt?: Date;
  private _finishedAt?: Date;
  private _tableNumber?: number;
  private _notes?: string;
  private readonly _createdAt: Date;
  private _updatedAt: Date;

  constructor(props: MatchProps) {
    this._id = props.id;
    this._tournamentId = props.tournamentId;
    this._round = props.round;
    this._roundName = props.roundName;
    this._matchNumber = props.matchNumber;
    this._playerAId = props.playerAId;
    this._playerBId = props.playerBId;
    this._scoreA = props.scoreA;
    this._scoreB = props.scoreB;
    this._maxScore = props.maxScore;
    this._winnerId = props.winnerId;
    this._loserId = props.loserId;
    this._nextMatchId = props.nextMatchId;
    this._nextMatchPosition = props.nextMatchPosition;
    this._status = props.status;
    this._scheduledAt = props.scheduledAt;
    this._startedAt = props.startedAt;
    this._finishedAt = props.finishedAt;
    this._tableNumber = props.tableNumber;
    this._notes = props.notes;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  // Getters
  get id(): string { return this._id; }
  get tournamentId(): string { return this._tournamentId; }
  get round(): number { return this._round; }
  get roundName(): string | undefined { return this._roundName; }
  get matchNumber(): number { return this._matchNumber; }
  get playerAId(): string | undefined { return this._playerAId; }
  get playerBId(): string | undefined { return this._playerBId; }
  get scoreA(): number { return this._scoreA; }
  get scoreB(): number { return this._scoreB; }
  get maxScore(): number { return this._maxScore; }
  get winnerId(): string | undefined { return this._winnerId; }
  get loserId(): string | undefined { return this._loserId; }
  get nextMatchId(): string | undefined { return this._nextMatchId; }
  get nextMatchPosition(): 'A' | 'B' | undefined { return this._nextMatchPosition; }
  get status(): MatchStatus { return this._status; }
  get scheduledAt(): Date | undefined { return this._scheduledAt; }
  get startedAt(): Date | undefined { return this._startedAt; }
  get finishedAt(): Date | undefined { return this._finishedAt; }
  get tableNumber(): number | undefined { return this._tableNumber; }
  get notes(): string | undefined { return this._notes; }
  get createdAt(): Date { return this._createdAt; }
  get updatedAt(): Date { return this._updatedAt; }

  // Métodos de domínio
  isReady(): boolean {
    return !!this._playerAId && !!this._playerBId && this._status === 'scheduled';
  }

  isFinished(): boolean {
    return this._status === 'finished';
  }

  hasBothPlayers(): boolean {
    return !!this._playerAId && !!this._playerBId;
  }

  isBye(): boolean {
    // Partida com apenas um jogador = bye automático
    return (!!this._playerAId && !this._playerBId) || (!this._playerAId && !!this._playerBId);
  }

  setPlayerA(playerId: string): void {
    if (this._playerAId) {
      throw new Error('PLAYER_A_ALREADY_SET');
    }
    this._playerAId = playerId;
    this._updatedAt = new Date();
  }

  setPlayerB(playerId: string): void {
    if (this._playerBId) {
      throw new Error('PLAYER_B_ALREADY_SET');
    }
    this._playerBId = playerId;
    this._updatedAt = new Date();
  }

  start(): void {
    if (!this.isReady()) {
      throw new Error('MATCH_NOT_READY');
    }
    this._status = 'in_progress';
    this._startedAt = new Date();
    this._updatedAt = new Date();
  }

  updateScore(scoreA: number, scoreB: number): void {
    if (this._status !== 'in_progress') {
      throw new Error('MATCH_NOT_IN_PROGRESS');
    }
    
    if (scoreA < 0 || scoreB < 0) {
      throw new Error('INVALID_SCORE');
    }
    
    if (scoreA > this._maxScore || scoreB > this._maxScore) {
      throw new Error('SCORE_EXCEEDS_MAX');
    }
    
    this._scoreA = scoreA;
    this._scoreB = scoreB;
    this._updatedAt = new Date();
  }

  finish(): void {
    if (this._status !== 'in_progress') {
      throw new Error('MATCH_NOT_IN_PROGRESS');
    }
    
    if (this._scoreA === this._scoreB) {
      throw new Error('MATCH_IS_TIE');
    }
    
    if (this._scoreA !== this._maxScore && this._scoreB !== this._maxScore) {
      throw new Error('MATCH_NOT_REACH_MAX_SCORE');
    }
    
    this._status = 'finished';
    this._finishedAt = new Date();
    
    if (this._scoreA > this._scoreB) {
      this._winnerId = this._playerAId;
      this._loserId = this._playerBId;
    } else {
      this._winnerId = this._playerBId;
      this._loserId = this._playerAId;
    }
    
    this._updatedAt = new Date();
  }

  setWalkover(winnerId: string): void {
    if (this._status === 'finished' || this._status === 'cancelled') {
      throw new Error('MATCH_ALREADY_FINISHED');
    }
    
    if (winnerId !== this._playerAId && winnerId !== this._playerBId) {
      throw new Error('INVALID_WINNER');
    }
    
    this._status = 'walkover';
    this._winnerId = winnerId;
    this._loserId = winnerId === this._playerAId ? this._playerBId : this._playerAId;
    this._finishedAt = new Date();
    this._updatedAt = new Date();
  }

  cancel(): void {
    if (this._status === 'finished') {
      throw new Error('MATCH_ALREADY_FINISHED');
    }
    this._status = 'cancelled';
    this._updatedAt = new Date();
  }

  schedule(date: Date, tableNumber?: number): void {
    this._scheduledAt = date;
    if (tableNumber !== undefined) this._tableNumber = tableNumber;
    this._updatedAt = new Date();
  }

  setRoundName(name: string): void {
    this._roundName = name;
    this._updatedAt = new Date();
  }

  addNotes(notes: string): void {
    this._notes = notes;
    this._updatedAt = new Date();
  }

  getWinnerScore(): number {
    return this._scoreA > this._scoreB ? this._scoreA : this._scoreB;
  }

  getLoserScore(): number {
    return this._scoreA > this._scoreB ? this._scoreB : this._scoreA;
  }

  toJSON(): MatchProps {
    return {
      id: this._id,
      tournamentId: this._tournamentId,
      round: this._round,
      roundName: this._roundName,
      matchNumber: this._matchNumber,
      playerAId: this._playerAId,
      playerBId: this._playerBId,
      scoreA: this._scoreA,
      scoreB: this._scoreB,
      maxScore: this._maxScore,
      winnerId: this._winnerId,
      loserId: this._loserId,
      nextMatchId: this._nextMatchId,
      nextMatchPosition: this._nextMatchPosition,
      status: this._status,
      scheduledAt: this._scheduledAt,
      startedAt: this._startedAt,
      finishedAt: this._finishedAt,
      tableNumber: this._tableNumber,
      notes: this._notes,
      createdAt: this._createdAt,
      updatedAt: this._updatedAt,
    };
  }
}