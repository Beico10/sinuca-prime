/**
 * Entidade de Usuário - Domínio Core
 * 
 * Representa qualquer pessoa cadastrada na plataforma.
 * Pode ser: jogador, organizador, ou master.
 * A role define as permissões, não há herança de entidades.
 */

export type UserRole = 'master' | 'organizer' | 'player';
export type UserStatus = 'active' | 'inactive' | 'suspended';

export interface UserProps {
  id: string;
  email: string;
  hashedPassword: string;
  name: string;
  cpf?: string;
  city?: string;
  state?: string;
  phone?: string;
  role: UserRole;
  status: UserStatus;
  createdAt: Date;
  updatedAt: Date;
}

export class User {
  private readonly _id: string;
  private _email: string;
  private _hashedPassword: string;
  private _name: string;
  private _cpf?: string;
  private _city?: string;
  private _state?: string;
  private _phone?: string;
  private _role: UserRole;
  private _status: UserStatus;
  private _createdAt: Date;
  private _updatedAt: Date;

  constructor(props: UserProps) {
    this._id = props.id;
    this._email = props.email;
    this._hashedPassword = props.hashedPassword;
    this._name = props.name;
    this._cpf = props.cpf;
    this._city = props.city;
    this._state = props.state;
    this._phone = props.phone;
    this._role = props.role;
    this._status = props.status;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  // Getters
  get id(): string { return this._id; }
  get email(): string { return this._email; }
  get name(): string { return this._name; }
  get cpf(): string | undefined { return this._cpf; }
  get city(): string | undefined { return this._city; }
  get state(): string | undefined { return this._state; }
  get phone(): string | undefined { return this._phone; }
  get role(): UserRole { return this._role; }
  get status(): UserStatus { return this._status; }
  get createdAt(): Date { return this._createdAt; }
  get updatedAt(): Date { return this._updatedAt; }

  // Métodos de domínio
  isActive(): boolean {
    return this._status === 'active';
  }

  isMaster(): boolean {
    return this._role === 'master';
  }

  isOrganizer(): boolean {
    return this._role === 'organizer';
  }

  canCreateTournament(): boolean {
    return this._role === 'master' || this._role === 'organizer';
  }

  updateProfile(name: string, city?: string, state?: string, phone?: string): void {
    this._name = name;
    if (city !== undefined) this._city = city;
    if (state !== undefined) this._state = state;
    if (phone !== undefined) this._phone = phone;
    this._updatedAt = new Date();
  }

  changeRole(newRole: UserRole): void {
    // Apenas master pode mudar roles - validação no usecase
    this._role = newRole;
    this._updatedAt = new Date();
  }

  suspend(): void {
    this._status = 'suspended';
    this._updatedAt = new Date();
  }

  activate(): void {
    this._status = 'active';
    this._updatedAt = new Date();
  }

  toJSON(): UserProps {
    return {
      id: this._id,
      email: this._email,
      hashedPassword: this._hashedPassword,
      name: this._name,
      cpf: this._cpf,
      city: this._city,
      state: this._state,
      phone: this._phone,
      role: this._role,
      status: this._status,
      createdAt: this._createdAt,
      updatedAt: this._updatedAt,
    };
  }
}