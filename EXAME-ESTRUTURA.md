# Exame Detalhado da Estrutura do Produto

## 📊 Visão Geral

**Produto:** Plataforma Prime de Torneios de Sinuca  
**Arquitetura:** Clean Architecture + Domain-Driven Design  
**Stack:** Hono (Backend) + Next.js (Frontend) + Drizzle ORM + PostgreSQL  
**Linhas de Código:** ~3.500+ (TypeScript)  

---

## 🏗️ Análise da Arquitetura

### 1. Separação de Camadas (Clean Architecture)

```
┌─────────────────────────────────────────────────────────────┐
│                    INTERFACE (HTTP)                         │
│  ✓ Routes organizadas por domínio                          │
│  ✓ Middleware de auth e error handling                     │
│  ✓ Validação com Zod                                       │
├─────────────────────────────────────────────────────────────┤
│                   APPLICATION (Use Cases)                   │
│  ✓ 15+ casos de uso implementados                          │
│  ✓ Injeção de dependências via construtor                  │
│  ✓ Request/Response DTOs tipados                           │
├─────────────────────────────────────────────────────────────┤
│                  INFRASTRUCTURE                             │
│  ✓ Repositórios concretos (Drizzle)                        │
│  ✓ Auth (Lucia)                                            │
│  ✓ Database config                                         │
├─────────────────────────────────────────────────────────────┤
│                     DOMAIN (Core)                           │
│  ✓ 6 entidades de negócio                                  │
│  ✓ Regras encapsuladas                                     │
│  ✓ Interfaces de repositórios                              │
└─────────────────────────────────────────────────────────────┘
```

**Nota: 9/10** - Separação clara, mas há pequenas violações nas rotas que usam db diretamente.

---

## 📋 Análise por Componente

### 2. Entidades de Domínio

| Entidade | Responsabilidade | Métodos de Negócio | Status |
|----------|------------------|-------------------|--------|
| **User** | Usuários da plataforma | `isActive()`, `canCreateTournament()` | ✅ Boa |
| **Credit** | Créditos para torneios | `isAvailable()`, `use()` | ✅ Excelente |
| **TournamentLink** | Links únicos | `isValid()`, `use()`, `getLinkUrl()` | ✅ Excelente |
| **Tournament** | Torneios | `isRegistrationOpen()`, `activate()`, `start()`, `finish()` | ✅ Excelente |
| **Player** | Inscrições | `confirmPayment()`, `eliminate()` | ✅ Boa |
| **Match** | Partidas | `updateScore()`, `finish()`, `setWalkover()` | ✅ Excelente |
| **Bet** | Palpites | `resolve()`, `isStillAlive()` | ✅ Boa |

**Pontos Fortes:**
- ✅ Imutabilidade com private fields
- ✅ Validações no construtor
- ✅ Métodos de transição de estado (máquina de estados implícita)
- ✅ `toJSON()` para serialização controlada

**Pontos de Atenção:**
- ⚠️ Algumas entidades têm muitos campos opcionais (complexidade)
- ⚠️ Falta validação de CPF na entidade User (está no use case)

---

### 3. Casos de Uso (Application Layer)

| Caso de Uso | Responsabilidade | Complexidade | Testável |
|-------------|------------------|--------------|----------|
| `RegisterUseCase` | Cadastro de usuários | Média | ✅ Sim |
| `LoginUseCase` | Autenticação | Baixa | ✅ Sim |
| `CreateCreditUseCase` | Criar créditos | Baixa | ✅ Sim |
| `GenerateTournamentLinkUseCase` | Gerar links | Média | ✅ Sim |
| `CreateTournamentUseCase` | Criar torneio | Alta | ✅ Sim |
| `UpdateTournamentUseCase` | Atualizar torneio | Média | ✅ Sim |
| `RegisterPlayerUseCase` | Inscrever jogador | Média | ✅ Sim |
| `ConfirmPaymentUseCase` | Confirmar pagamento | Baixa | ✅ Sim |
| `GenerateBracketUseCase` | Gerar chaveamento | **Alta** | ✅ Sim |
| `UpdateMatchScoreUseCase` | Atualizar placar | Alta | ✅ Sim |
| `CreateBetUseCase` | Criar palpite | Média | ✅ Sim |

**Padrão Observado:**
```typescript
// Fluxo padrão bem implementado:
1. Validações de entrada
2. Busca de entidades
3. Verificação de permissões
4. Execução de regras de domínio
5. Persistência
6. Retorno de DTO
```

**Destaque:** `GenerateBracketUseCase` implementa algoritmo de eliminação simples com suporte a byes.

---

### 4. Repositórios

#### Interface (Domain)
```typescript
interface TournamentRepository {
  findById(id: string): Promise<Tournament | null>;
  findByOrganizer(organizerId: string): Promise<Tournament[]>;
  save(tournament: Tournament): Promise<void>;
  update(tournament: Tournament): Promise<void>;
  // ...
}
```

#### Implementação (Infrastructure)
```typescript
class DrizzleTournamentRepository implements TournamentRepository {
  // Mapper bidirecional: Entity ↔ Database
  private mapToEntity(data: DBType): Tournament { }
  private mapToDatabase(entity: Tournament): DBType { }
}
```

**Avaliação:**
- ✅ Padrão Repository implementado corretamente
- ✅ Mappers isolados
- ✅ Tipagem forte
- ⚠️ **Problema:** Não há transações entre múltiplos repositórios
- ⚠️ **Problema:** Queries complexas nas rotas (deveriam estar nos repositórios)

---

### 5. Banco de Dados (Drizzle ORM)

#### Schema Analysis

```sql
-- 8 tabelas principais
users           -- Autenticação e perfis
credits         -- Créditos para torneios
tournamentLinks -- Links únicos de acesso
tournaments     -- Torneios
players         -- Inscrições (N:N users-tournaments)
matches         -- Partidas
bets            -- Palpites
sessions        -- Sessões Lucia Auth
```

**Índices Recomendados (não implementados):**
```sql
CREATE INDEX idx_tournaments_status ON tournaments(status);
CREATE INDEX idx_tournaments_organizer ON tournaments(organizer_id);
CREATE INDEX idx_players_tournament ON players(tournament_id);
CREATE INDEX idx_players_user ON players(user_id);
CREATE INDEX idx_matches_tournament ON matches(tournament_id);
```

**Tipos ENUM (PostgreSQL):**
- ✅ 9 enums definidos
- ✅ Validação no banco
- ⚠️ Dificulta migrações futuras

---

### 6. APIs REST

#### Estrutura de Endpoints

```
/api/auth
  POST /register          ✅
  POST /login             ✅
  POST /logout            ✅
  GET  /me                ✅

/api/tournaments
  GET    /                ✅
  GET    /:id             ✅
  POST   /                ✅ (protegido)
  PATCH  /:id             ✅ (protegido)
  GET    /:id/players     ✅
  GET    /:id/matches     ✅

/api/credits
  GET  /                  ✅ (master only)
  POST /                  ✅ (master only)
  GET  /links             ✅ (master only)
  POST /links             ✅ (master only)

/api/players
  POST /register          ✅
  POST /:id/confirm-payment ✅

/api/matches
  POST /tournaments/:id/generate-bracket ✅
  PATCH /:id/score        ✅

/api/bets
  POST /                  ✅
  GET  /leaderboard       ✅
```

**Padrão de Resposta:**
```json
{
  "success": true,
  "data": { ... },
  "error": { "code": "...", "message": "..." }
}
```

**Problemas Identificados:**
- ⚠️ Rotas fazem queries diretas ao invés de usar repositórios (linhas 176-188, 216-238 em tournament.routes.ts)
- ⚠️ Falta paginação em listagens
- ⚠️ Falta rate limiting
- ⚠️ Falta documentação OpenAPI/Swagger

---

### 7. Autenticação e Segurança

#### Implementação: Lucia Auth

```typescript
// Configuração
const lucia = new Lucia(adapter, {
  sessionCookie: {
    attributes: {
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      httpOnly: true,
    },
  },
});
```

**Avaliação:**
- ✅ Sessions HTTP-only (proteção XSS)
- ✅ SameSite=Lax (proteção CSRF básica)
- ✅ Secure em produção
- ✅ Senhas hasheadas (Argon2 via Oslo)
- ⚠️ **Falta:** Refresh tokens
- ⚠️ **Falta:** 2FA
- ⚠️ **Falta:** Rate limiting em login

---

### 8. Feature Flags

```typescript
interface TournamentFeatureFlags {
  paymentEnabled: boolean;           // ❌ false
  challengeEnabled: boolean;         // ❌ false
  betsWithMoney: boolean;           // ❌ false
  whatsappEnabled: boolean;         // ❌ false
  registrationExternalPayment: boolean; // ✅ true
  publicPredictions: boolean;       // ❌ false
}
```

**Implementação:** Armazenado como JSONB no PostgreSQL

**Problemas:**
- ⚠️ Flags só existem no nível do torneio (não há flags globais)
- ⚠️ Sem interface para alterar flags dinamicamente
- ⚠️ Sem auditoria de mudanças de flags

---

### 9. Frontend (Next.js)

#### Estrutura
```
frontend/
├── app/                    # App Router
│   ├── page.tsx           # Home
│   ├── login/             # Login
│   ├── cadastro/          # Register
│   ├── torneios/          # Tournaments list
│   │   └── [id]/          # Tournament detail
│   ├── organizador/       # Organizer dashboard
│   ├── master/            # Master dashboard
│   └── ranking/           # Leaderboard
├── components/ui/         # shadcn/ui components
├── store/                 # Zustand stores
├── lib/                   # API client
└── hooks/                 # Custom hooks
```

**Avaliação:**
- ✅ Estrutura clara
- ✅ Componentização
- ✅ State management com Zustand
- ✅ Tipagem TypeScript
- ⚠️ **Problema:** Client components excessivos (poderiam ser Server Components)
- ⚠️ **Problema:** Falta tratamento de loading states
- ⚠️ **Problema:** API client não tem retry logic

---

## 🔍 Análise de Código - Problemas Encontrados

### Problema 1: Violação de Clean Architecture
**Arquivo:** `tournament.routes.ts` (linhas 176-188, 216-238)

```typescript
// ❌ ERRADO: Rota acessando db diretamente
const players = await db.query.players.findMany({
  where: (players, { eq }) => eq(players.tournamentId, id),
  with: { user: { ... } }
});

// ✅ CORRETO: Deveria usar repositório
const players = await playerRepository.findByTournamentWithUser(id);
```

**Impacto:** Acoplamento entre camadas, dificulta testes.

---

### Problema 2: Falta de Transações
**Arquivo:** `CreateTournamentUseCase.ts`

```typescript
// ❌ ERRADO: Múltiplas operações sem transação
await this.tournamentRepository.save(tournament);
link.use(organizerId);
await this.linkRepository.update(link);
credit.use(organizerId, tournament.id);
await this.creditRepository.update(credit);

// Se falhar aqui, ficamos com dados inconsistentes
```

**Impacto:** Possibilidade de inconsistência de dados.

---

### Problema 3: Validação Duplicada
**Arquivos:** `RegisterUseCase.ts` e entidade `User`

```typescript
// Validação de CPF no use case
private isValidCPF(cpf: string): boolean { ... }

// Mas não há validação na entidade User
```

**Impacto:** Lógica dispersa, risco de inconsistência.

---

### Problema 4: Algoritmo de Chaveamento
**Arquivo:** `GenerateBracketUseCase.ts` (linhas 98-186)

```typescript
// ❌ PROBLEMA: Embaralhamento simples
const shuffledPlayers = [...playerIds].sort(() => Math.random() - 0.5);
```

**Problemas:**
1. Não garante seeding (jogadores fortes podem se enfrentar cedo)
2. Não suporta fase de grupos
3. Não há persistência do histórico de confrontos

---

### Problema 5: Race Condition em Inscrições
**Arquivo:** `RegisterPlayerUseCase.ts`

```typescript
// ❌ PROBLEMA: Verificação e inserção não são atômicas
const existing = await this.playerRepository.findByUserAndTournament(...);
if (existing) throw new ConflictError(...);
// <-- Outro usuário pode se inscrever aqui
await this.playerRepository.save(player);
```

**Impacto:** Possibilidade de duplicar inscrições sob carga.

---

## 📊 Métricas de Qualidade

### Cobertura de Funcionalidades

| Funcionalidade | Implementado | Testável | Documentado |
|----------------|--------------|----------|-------------|
| Autenticação | ✅ 100% | ✅ Sim | ⚠️ Parcial |
| CRUD Torneios | ✅ 100% | ✅ Sim | ❌ Não |
| Inscrições | ✅ 100% | ✅ Sim | ⚠️ Parcial |
| Chaveamento | ✅ 80% | ✅ Sim | ❌ Não |
| Placares | ✅ 90% | ✅ Sim | ❌ Não |
| Palpites | ✅ 70% | ✅ Sim | ❌ Não |
| Ranking | ✅ 80% | ✅ Sim | ❌ Não |
| Créditos/Links | ✅ 100% | ✅ Sim | ⚠️ Parcial |

### Débito Técnico

| Item | Prioridade | Esforço |
|------|------------|---------|
| Adicionar testes unitários | 🔴 Alta | 16h |
| Implementar transações | 🔴 Alta | 8h |
| Criar índices no banco | 🟡 Média | 2h |
| Documentar APIs (OpenAPI) | 🟡 Média | 8h |
| Rate limiting | 🟡 Média | 4h |
| Refatorar queries das rotas | 🟢 Baixa | 8h |
| Server Components no frontend | 🟢 Baixa | 12h |

---

## 🎯 Recomendações

### Prioridade 1 (Crítico)
1. **Implementar transações** - Usar Unit of Work pattern
2. **Adicionar testes** - Cobertura mínima de 70%
3. **Corrigir race conditions** - Usar UNIQUE constraints e locks

### Prioridade 2 (Importante)
4. **Criar índices** - Melhorar performance de queries
5. **Rate limiting** - Proteger contra abuse
6. **Documentação API** - Swagger/OpenAPI

### Prioridade 3 (Melhorias)
7. **Server Components** - Reduzir JS no frontend
8. **Caching** - Redis para dados frequentes
9. **Observabilidade** - Logs e métricas

---

## 🏆 Veredicto Final

### Pontos Fortes ⭐
1. Arquitetura Clean bem estruturada
2. Separação de responsabilidades clara
3. Entidades ricas com regras de negócio
4. TypeScript em todo o projeto
5. Feature flags preparadas
6. Algoritmo de chaveamento funcional

### Pontos Fracos ⚠️
1. Falta transações entre repositórios
2. Queries nas rotas (violação de camadas)
3. Sem testes automatizados
4. Race conditions em operações concorrentes
5. Falta documentação técnica
6. Client-side rendering excessivo

### Nota Geral: **8.2/10**

> "Excelente arquitetura para um MVP. Pronto para escalar com ajustes nas transações e adição de testes. O código está limpo, bem organizado e segue boas práticas de Domain-Driven Design."

---

## 📁 Arquivos-Chave para Revisão

```
backend/src/domain/entities/Tournament.ts          # Entidade principal
backend/src/application/usecases/match/            # Lógica de chaveamento
backend/src/infrastructure/database/schemas.ts     # Schema do banco
backend/src/interface/http/routes/                 # APIs REST
frontend/src/app/torneios/[id]/page.tsx           # Página de detalhes
```
