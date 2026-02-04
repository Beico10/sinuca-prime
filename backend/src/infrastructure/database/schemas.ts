/**
 * Schemas do Drizzle ORM
 * 
 * Definição das tabelas do PostgreSQL mapeadas para TypeScript.
 * Todas as tabelas incluem timestamps e soft delete onde aplicável.
 */

import { pgTable, uuid, varchar, text, timestamp, integer, boolean, jsonb, pgEnum } from 'drizzle-orm/pg-core';

// Enums
export const userRoleEnum = pgEnum('user_role', ['master', 'organizer', 'player']);
export const userStatusEnum = pgEnum('user_status', ['active', 'inactive', 'suspended']);
export const creditStatusEnum = pgEnum('credit_status', ['available', 'used', 'expired']);
export const linkStatusEnum = pgEnum('link_status', ['active', 'used', 'expired']);
export const tournamentStatusEnum = pgEnum('tournament_status', ['draft', 'active', 'in_progress', 'finished', 'cancelled']);
export const playerStatusEnum = pgEnum('player_status', ['registered', 'confirmed', 'eliminated', 'champion']);
export const paymentStatusEnum = pgEnum('payment_status', ['pending', 'confirmed', 'waived']);
export const matchStatusEnum = pgEnum('match_status', ['scheduled', 'in_progress', 'finished', 'cancelled', 'walkover']);
export const betTypeEnum = pgEnum('bet_type', ['match_winner', 'tournament_champion']);
export const betStatusEnum = pgEnum('bet_status', ['active', 'won', 'lost', 'cancelled']);

// Tabela de Usuários
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  hashedPassword: varchar('hashed_password', { length: 255 }).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  cpf: varchar('cpf', { length: 14 }).unique(),
  city: varchar('city', { length: 100 }),
  state: varchar('state', { length: 2 }),
  phone: varchar('phone', { length: 20 }),
  role: userRoleEnum('role').notNull().default('player'),
  status: userStatusEnum('status').notNull().default('active'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// Tabela de Créditos
export const credits = pgTable('credits', {
  id: uuid('id').primaryKey().defaultRandom(),
  status: creditStatusEnum('status').notNull().default('available'),
  createdById: uuid('created_by_id').notNull().references(() => users.id),
  usedById: uuid('used_by_id').references(() => users.id),
  usedAt: timestamp('used_at', { withTimezone: true }),
  tournamentId: uuid('tournament_id'),
  expiresAt: timestamp('expires_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

// Tabela de Links de Torneio
export const tournamentLinks = pgTable('tournament_links', {
  id: uuid('id').primaryKey().defaultRandom(),
  token: varchar('token', { length: 64 }).notNull().unique(),
  creditId: uuid('credit_id').notNull().references(() => credits.id),
  status: linkStatusEnum('status').notNull().default('active'),
  expiresAt: timestamp('expires_at', { withTimezone: true }),
  usedAt: timestamp('used_at', { withTimezone: true }),
  usedById: uuid('used_by_id').references(() => users.id),
  createdById: uuid('created_by_id').notNull().references(() => users.id),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

// Feature Flags como JSONB
export const defaultFeatureFlags = {
  paymentEnabled: false,
  challengeEnabled: false,
  betsWithMoney: false,
  whatsappEnabled: false,
  registrationExternalPayment: true,
  publicPredictions: false,
};

// Tabela de Torneios
export const tournaments = pgTable('tournaments', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  location: varchar('location', { length: 255 }).notNull(),
  address: varchar('address', { length: 255 }),
  startDate: timestamp('start_date', { withTimezone: true }).notNull(),
  endDate: timestamp('end_date', { withTimezone: true }),
  registrationDeadline: timestamp('registration_deadline', { withTimezone: true }),
  prizeText: text('prize_text'),
  entryFee: integer('entry_fee'), // em centavos
  pixKey: varchar('pix_key', { length: 255 }),
  maxPlayers: integer('max_players'),
  status: tournamentStatusEnum('status').notNull().default('draft'),
  organizerId: uuid('organizer_id').notNull().references(() => users.id),
  creditId: uuid('credit_id').notNull().references(() => credits.id),
  featureFlags: jsonb('feature_flags').notNull().default(defaultFeatureFlags),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// Tabela de Jogadores (inscrições em torneios)
export const players = pgTable('players', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id),
  tournamentId: uuid('tournament_id').notNull().references(() => tournaments.id),
  status: playerStatusEnum('status').notNull().default('registered'),
  paymentStatus: paymentStatusEnum('payment_status').notNull().default('pending'),
  externalPixReference: text('external_pix_reference'),
  ranking: integer('ranking'),
  notes: text('notes'),
  registeredAt: timestamp('registered_at', { withTimezone: true }).notNull().defaultNow(),
  confirmedAt: timestamp('confirmed_at', { withTimezone: true }),
  eliminatedAt: timestamp('eliminated_at', { withTimezone: true }),
});

// Tabela de Partidas
export const matches = pgTable('matches', {
  id: uuid('id').primaryKey().defaultRandom(),
  tournamentId: uuid('tournament_id').notNull().references(() => tournaments.id),
  round: integer('round').notNull(),
  roundName: varchar('round_name', { length: 50 }),
  matchNumber: integer('match_number').notNull(),
  playerAId: uuid('player_a_id').references(() => players.id),
  playerBId: uuid('player_b_id').references(() => players.id),
  scoreA: integer('score_a').notNull().default(0),
  scoreB: integer('score_b').notNull().default(0),
  maxScore: integer('max_score').notNull().default(10),
  winnerId: uuid('winner_id').references(() => players.id),
  loserId: uuid('loser_id').references(() => players.id),
  nextMatchId: uuid('next_match_id'),
  nextMatchPosition: varchar('next_match_position', { length: 1 }),
  status: matchStatusEnum('status').notNull().default('scheduled'),
  scheduledAt: timestamp('scheduled_at', { withTimezone: true }),
  startedAt: timestamp('started_at', { withTimezone: true }),
  finishedAt: timestamp('finished_at', { withTimezone: true }),
  tableNumber: integer('table_number'),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// Tabela de Palpites
export const bets = pgTable('bets', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id),
  tournamentId: uuid('tournament_id').notNull().references(() => tournaments.id),
  matchId: uuid('match_id').references(() => matches.id),
  betType: betTypeEnum('bet_type').notNull(),
  selectedPlayerId: uuid('selected_player_id').notNull().references(() => players.id),
  status: betStatusEnum('status').notNull().default('active'),
  points: integer('points'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  resolvedAt: timestamp('resolved_at', { withTimezone: true }),
});

// Tabela de Sessões (para Lucia Auth)
export const sessions = pgTable('sessions', {
  id: varchar('id', { length: 255 }).primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

// Tipos TypeScript inferidos dos schemas
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Credit = typeof credits.$inferSelect;
export type NewCredit = typeof credits.$inferInsert;
export type TournamentLink = typeof tournamentLinks.$inferSelect;
export type NewTournamentLink = typeof tournamentLinks.$inferInsert;
export type Tournament = typeof tournaments.$inferSelect;
export type NewTournament = typeof tournaments.$inferInsert;
export type Player = typeof players.$inferSelect;
export type NewPlayer = typeof players.$inferInsert;
export type Match = typeof matches.$inferSelect;
export type NewMatch = typeof matches.$inferInsert;
export type Bet = typeof bets.$inferSelect;
export type NewBet = typeof bets.$inferInsert;