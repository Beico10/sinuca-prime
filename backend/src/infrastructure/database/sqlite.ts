/**
 * Configuração SQLite para demonstração
 * Versão simplificada para deploy rápido
 */

import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { text, integer, sqliteTable } from 'drizzle-orm/sqlite-core';
import { v4 as uuidv4 } from 'uuid';

// Cria conexão SQLite
const sqlite = new Database('/tmp/sinuca.db');
sqlite.pragma('journal_mode = WAL');

// Exporta db drizzle
export const db = drizzle(sqlite);

// Inicializa tabelas
export function initDatabase() {
  // Users table
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      hashed_password TEXT NOT NULL,
      name TEXT NOT NULL,
      cpf TEXT UNIQUE,
      city TEXT,
      state TEXT,
      phone TEXT,
      role TEXT DEFAULT 'player',
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Credits table
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS credits (
      id TEXT PRIMARY KEY,
      status TEXT DEFAULT 'available',
      created_by_id TEXT NOT NULL,
      used_by_id TEXT,
      used_at DATETIME,
      tournament_id TEXT,
      expires_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tournament links table
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS tournament_links (
      id TEXT PRIMARY KEY,
      token TEXT UNIQUE NOT NULL,
      credit_id TEXT NOT NULL,
      status TEXT DEFAULT 'active',
      expires_at DATETIME,
      used_at DATETIME,
      used_by_id TEXT,
      created_by_id TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tournaments table
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS tournaments (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      location TEXT NOT NULL,
      address TEXT,
      start_date DATETIME NOT NULL,
      end_date DATETIME,
      registration_deadline DATETIME,
      prize_text TEXT,
      entry_fee INTEGER,
      pix_key TEXT,
      max_players INTEGER,
      status TEXT DEFAULT 'draft',
      organizer_id TEXT NOT NULL,
      credit_id TEXT NOT NULL,
      feature_flags TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Players table
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS players (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      tournament_id TEXT NOT NULL,
      status TEXT DEFAULT 'registered',
      payment_status TEXT DEFAULT 'pending',
      external_pix_reference TEXT,
      ranking INTEGER,
      notes TEXT,
      registered_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      confirmed_at DATETIME,
      eliminated_at DATETIME
    )
  `);

  // Matches table
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS matches (
      id TEXT PRIMARY KEY,
      tournament_id TEXT NOT NULL,
      round INTEGER NOT NULL,
      round_name TEXT,
      match_number INTEGER NOT NULL,
      player_a_id TEXT,
      player_b_id TEXT,
      score_a INTEGER DEFAULT 0,
      score_b INTEGER DEFAULT 0,
      max_score INTEGER DEFAULT 10,
      winner_id TEXT,
      loser_id TEXT,
      next_match_id TEXT,
      next_match_position TEXT,
      status TEXT DEFAULT 'scheduled',
      scheduled_at DATETIME,
      started_at DATETIME,
      finished_at DATETIME,
      table_number INTEGER,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Bets table
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS bets (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      tournament_id TEXT NOT NULL,
      match_id TEXT,
      bet_type TEXT NOT NULL,
      selected_player_id TEXT NOT NULL,
      status TEXT DEFAULT 'active',
      points INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      resolved_at DATETIME
    )
  `);

  // Sessions table
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at DATETIME NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  console.log('✅ Database initialized');
}

// Seed data
export function seedDatabase() {
  const stmt = sqlite.prepare('SELECT COUNT(*) as count FROM users');
  const result = stmt.get() as { count: number };
  
  if (result.count === 0) {
    console.log('🌱 Seeding database...');
    
    // Create master user
    const masterId = uuidv4();
    sqlite.prepare(`
      INSERT INTO users (id, email, hashed_password, name, role, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(masterId, 'master@sinuca.prime', '$argon2id$v=19$m=65536,t=3,p=4$...', 'Master Admin', 'master', 'active');
    
    // Create sample organizer
    const organizerId = uuidv4();
    sqlite.prepare(`
      INSERT INTO users (id, email, hashed_password, name, city, state, role, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(organizerId, 'organizador@exemplo.com', '$argon2id$v=19$m=65536,t=3,p=4$...', 'João Organizador', 'São Paulo', 'SP', 'organizer', 'active');
    
    // Create sample players
    const players = [
      { name: 'Carlos Silva', city: 'São Paulo', state: 'SP' },
      { name: 'Pedro Santos', city: 'Rio de Janeiro', state: 'RJ' },
      { name: 'Marcos Oliveira', city: 'Belo Horizonte', state: 'MG' },
      { name: 'André Souza', city: 'Curitiba', state: 'PR' },
      { name: 'Bruno Lima', city: 'São Paulo', state: 'SP' },
      { name: 'Diego Costa', city: 'Fortaleza', state: 'CE' },
      { name: 'Fábio Pereira', city: 'Salvador', state: 'BA' },
      { name: 'Gustavo Martins', city: 'Recife', state: 'PE' },
    ];
    
    players.forEach((p, i) => {
      const id = uuidv4();
      sqlite.prepare(`
        INSERT INTO users (id, email, hashed_password, name, city, state, role, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(id, `jogador${i+1}@exemplo.com`, 'hashed', p.name, p.city, p.state, 'player', 'active');
    });
    
    // Create sample tournament
    const tournamentId = uuidv4();
    const creditId = uuidv4();
    
    sqlite.prepare(`
      INSERT INTO credits (id, status, created_by_id, used_by_id, tournament_id, used_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(creditId, 'used', masterId, organizerId, tournamentId, new Date().toISOString());
    
    sqlite.prepare(`
      INSERT INTO tournaments (id, name, description, location, address, start_date, end_date, 
        registration_deadline, prize_text, entry_fee, pix_key, max_players, status, 
        organizer_id, credit_id, feature_flags)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      tournamentId,
      'Campeonato Prime de Sinuca 2024',
      'O maior campeonato de sinuca da região! Venha competir com os melhores jogadores.',
      'Sinuca Prime Club',
      'Rua das Bilhares, 123 - Centro',
      new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      new Date(Date.now() + 9 * 24 * 60 * 60 * 1000).toISOString(),
      new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
      '1º Lugar: R$ 5.000 | 2º Lugar: R$ 2.000 | 3º Lugar: R$ 1.000',
      5000,
      '11999999999',
      32,
      'active',
      organizerId,
      creditId,
      JSON.stringify({
        paymentEnabled: false,
        challengeEnabled: false,
        betsWithMoney: false,
        whatsappEnabled: false,
        registrationExternalPayment: true,
        publicPredictions: true
      })
    );
    
    console.log('✅ Database seeded');
  }
}