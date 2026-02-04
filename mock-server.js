/**
 * Mock Server para Demonstração
 * Simula a API do backend com dados em memória
 */

const http = require('http');
const url = require('url');

// Dados mockados
const mockData = {
  users: [
    { id: '1', email: 'master@sinuca.prime', name: 'Master Admin', role: 'master' },
    { id: '2', email: 'organizador@exemplo.com', name: 'João Organizador', role: 'organizer', city: 'São Paulo', state: 'SP' },
    { id: '3', email: 'jogador1@exemplo.com', name: 'Carlos Silva', role: 'player', city: 'São Paulo', state: 'SP' },
    { id: '4', email: 'jogador2@exemplo.com', name: 'Pedro Santos', role: 'player', city: 'Rio de Janeiro', state: 'RJ' },
    { id: '5', email: 'jogador3@exemplo.com', name: 'Marcos Oliveira', role: 'player', city: 'Belo Horizonte', state: 'MG' },
    { id: '6', email: 'jogador4@exemplo.com', name: 'André Souza', role: 'player', city: 'Curitiba', state: 'PR' },
    { id: '7', email: 'jogador5@exemplo.com', name: 'Bruno Lima', role: 'player', city: 'São Paulo', state: 'SP' },
    { id: '8', email: 'jogador6@exemplo.com', name: 'Diego Costa', role: 'player', city: 'Fortaleza', state: 'CE' },
    { id: '9', email: 'jogador7@exemplo.com', name: 'Fábio Pereira', role: 'player', city: 'Salvador', state: 'BA' },
    { id: '10', email: 'jogador8@exemplo.com', name: 'Gustavo Martins', role: 'player', city: 'Recife', state: 'PE' },
  ],
  tournaments: [
    {
      id: 't1',
      name: 'Campeonato Prime de Sinuca 2024',
      description: 'O maior campeonato de sinuca da região! Venha competir com os melhores jogadores.',
      location: 'Sinuca Prime Club',
      address: 'Rua das Bilhares, 123 - Centro',
      startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      endDate: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000).toISOString(),
      registrationDeadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
      prizeText: '1º Lugar: R$ 5.000 | 2º Lugar: R$ 2.000 | 3º Lugar: R$ 1.000',
      entryFee: 5000,
      pixKey: '11999999999',
      maxPlayers: 32,
      status: 'active',
      organizerId: '2',
      featureFlags: {
        paymentEnabled: false,
        challengeEnabled: false,
        betsWithMoney: false,
        whatsappEnabled: false,
        registrationExternalPayment: true,
        publicPredictions: true
      }
    },
    {
      id: 't2',
      name: 'Torneio Regional de Sinuca',
      description: 'Competição regional para jogadores de todos os níveis.',
      location: 'Bar do Zé',
      address: 'Av. Principal, 500',
      startDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      prizeText: 'Troféu + R$ 1.000',
      entryFee: 2000,
      maxPlayers: 16,
      status: 'active',
      organizerId: '2',
      featureFlags: {
        paymentEnabled: false,
        registrationExternalPayment: true,
        publicPredictions: true
      }
    },
    {
      id: 't3',
      name: 'Desafio dos Campeões',
      description: 'Torneio exclusivo para os melhores jogadores.',
      location: 'Academia de Sinuca Pro',
      startDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      endDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
      prizeText: 'R$ 10.000 + Vaga no Nacional',
      entryFee: 10000,
      maxPlayers: 8,
      status: 'in_progress',
      organizerId: '2',
      featureFlags: {
        paymentEnabled: false,
        registrationExternalPayment: true,
        publicPredictions: true
      }
    }
  ],
  players: [
    { id: 'p1', userId: '3', tournamentId: 't1', status: 'confirmed', paymentStatus: 'confirmed', name: 'Carlos Silva', city: 'São Paulo', state: 'SP' },
    { id: 'p2', userId: '4', tournamentId: 't1', status: 'confirmed', paymentStatus: 'confirmed', name: 'Pedro Santos', city: 'Rio de Janeiro', state: 'RJ' },
    { id: 'p3', userId: '5', tournamentId: 't1', status: 'confirmed', paymentStatus: 'confirmed', name: 'Marcos Oliveira', city: 'Belo Horizonte', state: 'MG' },
    { id: 'p4', userId: '6', tournamentId: 't1', status: 'confirmed', paymentStatus: 'confirmed', name: 'André Souza', city: 'Curitiba', state: 'PR' },
    { id: 'p5', userId: '7', tournamentId: 't1', status: 'registered', paymentStatus: 'pending', name: 'Bruno Lima', city: 'São Paulo', state: 'SP' },
    { id: 'p6', userId: '8', tournamentId: 't1', status: 'confirmed', paymentStatus: 'confirmed', name: 'Diego Costa', city: 'Fortaleza', state: 'CE' },
    { id: 'p7', userId: '9', tournamentId: 't1', status: 'confirmed', paymentStatus: 'confirmed', name: 'Fábio Pereira', city: 'Salvador', state: 'BA' },
    { id: 'p8', userId: '10', tournamentId: 't1', status: 'confirmed', paymentStatus: 'confirmed', name: 'Gustavo Martins', city: 'Recife', state: 'PE' },
  ],
  matches: [
    { id: 'm1', tournamentId: 't3', round: 1, roundName: 'Quartas de Final', matchNumber: 1, playerAId: 'p1', playerBId: 'p2', scoreA: 10, scoreB: 7, maxScore: 10, winnerId: 'p1', status: 'finished' },
    { id: 'm2', tournamentId: 't3', round: 1, roundName: 'Quartas de Final', matchNumber: 2, playerAId: 'p3', playerBId: 'p4', scoreA: 8, scoreB: 10, maxScore: 10, winnerId: 'p4', status: 'finished' },
    { id: 'm3', tournamentId: 't3', round: 1, roundName: 'Quartas de Final', matchNumber: 3, playerAId: 'p5', playerBId: 'p6', scoreA: 10, scoreB: 9, maxScore: 10, winnerId: 'p5', status: 'finished' },
    { id: 'm4', tournamentId: 't3', round: 1, roundName: 'Quartas de Final', matchNumber: 4, playerAId: 'p7', playerBId: 'p8', scoreA: 6, scoreB: 10, maxScore: 10, winnerId: 'p8', status: 'finished' },
    { id: 'm5', tournamentId: 't3', round: 2, roundName: 'Semifinal', matchNumber: 1, playerAId: 'p1', playerBId: 'p4', scoreA: 0, scoreB: 0, maxScore: 10, status: 'scheduled' },
    { id: 'm6', tournamentId: 't3', round: 2, roundName: 'Semifinal', matchNumber: 2, playerAId: 'p5', playerBId: 'p8', scoreA: 0, scoreB: 0, maxScore: 10, status: 'scheduled' },
  ],
  credits: [
    { id: 'c1', status: 'used', createdById: '1', usedById: '2', usedAt: new Date().toISOString(), tournamentId: 't1' },
    { id: 'c2', status: 'used', createdById: '1', usedById: '2', usedAt: new Date().toISOString(), tournamentId: 't2' },
    { id: 'c3', status: 'available', createdById: '1' },
    { id: 'c4', status: 'available', createdById: '1' },
  ],
  links: [
    { id: 'l1', token: 'abc123xyz789', creditId: 'c1', status: 'used', usedById: '2', url: 'http://localhost:3000/redeem/abc123xyz789' },
    { id: 'l2', token: 'def456uvw012', creditId: 'c2', status: 'used', usedById: '2', url: 'http://localhost:3000/redeem/def456uvw012' },
  ],
  bets: [
    { userId: '3', tournamentId: 't3', totalPoints: 150, correctBets: 8 },
    { userId: '4', tournamentId: 't3', totalPoints: 120, correctBets: 6 },
    { userId: '5', tournamentId: 't3', totalPoints: 100, correctBets: 5 },
    { userId: '6', tournamentId: 't3', totalPoints: 90, correctBets: 4 },
    { userId: '7', tournamentId: 't3', totalPoints: 80, correctBets: 4 },
  ],
  sessions: {}
};

// Helper para respostas JSON
const jsonResponse = (res, data, status = 200) => {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  });
  res.end(JSON.stringify(data));
};

// Router
const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const path = parsedUrl.pathname;
  const method = req.method;

  console.log(`${method} ${path}`);

  // CORS preflight
  if (method === 'OPTIONS') {
    res.writeHead(200, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    res.end();
    return;
  }

  // Health check
  if (path === '/health') {
    jsonResponse(res, { status: 'ok', timestamp: new Date().toISOString() });
    return;
  }

  // Auth routes
  if (path === '/api/auth/register' && method === 'POST') {
    jsonResponse(res, { 
      success: true, 
      data: { 
        user: { id: '99', email: 'novo@exemplo.com', name: 'Novo Usuário', role: 'player' } 
      } 
    }, 201);
    return;
  }

  if (path === '/api/auth/login' && method === 'POST') {
    jsonResponse(res, { 
      success: true, 
      data: { 
        user: mockData.users[0]
      } 
    });
    return;
  }

  if (path === '/api/auth/me' && method === 'GET') {
    jsonResponse(res, { 
      success: true, 
      data: { user: mockData.users[0] } 
    });
    return;
  }

  if (path === '/api/auth/logout' && method === 'POST') {
    jsonResponse(res, { success: true, message: 'Logout realizado' });
    return;
  }

  // Tournaments routes
  if (path === '/api/tournaments' && method === 'GET') {
    const tournaments = mockData.tournaments.map(t => ({
      id: t.id,
      name: t.name,
      description: t.description,
      location: t.location,
      startDate: t.startDate,
      status: t.status,
      prizeText: t.prizeText,
      maxPlayers: t.maxPlayers,
    }));
    jsonResponse(res, { success: true, data: tournaments });
    return;
  }

  if (path.match(/^\/api\/tournaments\/[^/]+$/) && method === 'GET') {
    const id = path.split('/')[3];
    const tournament = mockData.tournaments.find(t => t.id === id);
    if (tournament) {
      jsonResponse(res, { success: true, data: tournament });
    } else {
      jsonResponse(res, { success: false, error: { code: 'NOT_FOUND', message: 'Torneio não encontrado' } }, 404);
    }
    return;
  }

  if (path.match(/^\/api\/tournaments\/[^/]+\/players$/) && method === 'GET') {
    const tournamentId = path.split('/')[3];
    const players = mockData.players
      .filter(p => p.tournamentId === tournamentId)
      .map(p => ({
        id: p.id,
        userId: p.userId,
        name: p.name,
        city: p.city,
        state: p.state,
        status: p.status,
        ranking: p.ranking,
      }));
    jsonResponse(res, { success: true, data: players });
    return;
  }

  if (path.match(/^\/api\/tournaments\/[^/]+\/matches$/) && method === 'GET') {
    const tournamentId = path.split('/')[3];
    const matches = mockData.matches
      .filter(m => m.tournamentId === tournamentId)
      .map(m => {
        const playerA = mockData.players.find(p => p.id === m.playerAId);
        const playerB = mockData.players.find(p => p.id === m.playerBId);
        return {
          ...m,
          playerA: playerA ? { id: playerA.id, name: playerA.name } : null,
          playerB: playerB ? { id: playerB.id, name: playerB.name } : null,
        };
      });
    jsonResponse(res, { success: true, data: matches });
    return;
  }

  // Credits routes
  if (path === '/api/credits' && method === 'GET') {
    jsonResponse(res, { success: true, data: mockData.credits });
    return;
  }

  if (path === '/api/credits' && method === 'POST') {
    const newCredit = { 
      id: 'c' + Date.now(), 
      status: 'available', 
      createdById: '1',
      createdAt: new Date().toISOString()
    };
    mockData.credits.push(newCredit);
    jsonResponse(res, { success: true, data: { credit: newCredit } }, 201);
    return;
  }

  if (path === '/api/credits/links' && method === 'GET') {
    jsonResponse(res, { success: true, data: mockData.links });
    return;
  }

  if (path === '/api/credits/links' && method === 'POST') {
    const newLink = { 
      id: 'l' + Date.now(), 
      token: 'token' + Date.now(), 
      creditId: 'c3',
      status: 'active',
      url: `http://localhost:3000/redeem/token${Date.now()}`
    };
    mockData.links.push(newLink);
    jsonResponse(res, { success: true, data: { link: newLink } });
    return;
  }

  // Bets routes
  if (path === '/api/bets/leaderboard' && method === 'GET') {
    const leaderboard = mockData.bets.map((b, i) => ({
      userId: b.userId,
      totalPoints: b.totalPoints,
      correctBets: b.correctBets,
      user: mockData.users.find(u => u.id === b.userId)
    })).sort((a, b) => b.totalPoints - a.totalPoints);
    jsonResponse(res, { success: true, data: leaderboard });
    return;
  }

  // Default 404
  jsonResponse(res, { success: false, error: { code: 'NOT_FOUND', message: 'Rota não encontrada' } }, 404);
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log('🎱 Mock Server - Plataforma Prime de Torneios de Sinuca');
  console.log(`✅ Servidor rodando em http://localhost:${PORT}`);
  console.log('');
  console.log('Endpoints disponíveis:');
  console.log('  GET  /health');
  console.log('  POST /api/auth/login');
  console.log('  GET  /api/auth/me');
  console.log('  GET  /api/tournaments');
  console.log('  GET  /api/tournaments/:id');
  console.log('  GET  /api/tournaments/:id/players');
  console.log('  GET  /api/tournaments/:id/matches');
  console.log('  GET  /api/credits');
  console.log('  POST /api/credits');
  console.log('  GET  /api/credits/links');
  console.log('  GET  /api/bets/leaderboard');
});