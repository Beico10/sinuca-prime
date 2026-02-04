# Arquitetura da Plataforma Prime

## Visão Geral

A Plataforma Prime segue os princípios da **Clean Architecture** e **Domain-Driven Design (DDD)**, garantindo:

- **Independência de frameworks**: O domínio não depende de bibliotecas externas
- **Testabilidade**: Regras de negócio podem ser testadas isoladamente
- **Independência de UI**: A interface pode ser trocada sem afetar o domínio
- **Independência de banco de dados**: O banco pode ser trocado sem afetar o domínio

## Camadas da Arquitetura

```
┌─────────────────────────────────────────┐
│           Interface (HTTP)              │
│  - Routes, Controllers, Middleware      │
├─────────────────────────────────────────┤
│         Application (Use Cases)         │
│  - Orquestração de regras de negócio    │
├─────────────────────────────────────────┤
│         Infrastructure                  │
│  - Database, Auth, External Services    │
├─────────────────────────────────────────┤
│            Domain (Core)                │
│  - Entities, Repositories (interfaces)  │
│  - Services, Errors                     │
└─────────────────────────────────────────┘
```

## Domain Layer (Camada de Domínio)

### Entidades

Entidades são objetos de negócio com identidade própria e ciclo de vida:

- **User**: Usuários da plataforma (master, organizer, player)
- **Credit**: Créditos para criação de torneios
- **TournamentLink**: Links únicos para resgate de créditos
- **Tournament**: Torneios de sinuca
- **Player**: Inscrições de jogadores em torneios
- **Match**: Partidas entre jogadores
- **Bet**: Palpites dos usuários

### Regras de Negócio nas Entidades

Cada entidade encapsula suas próprias regras:

```typescript
// Exemplo: Credit.ts
class Credit {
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
    // ...
  }
}
```

### Repositórios (Interfaces)

Definem contratos para acesso a dados, sem especificar implementação:

```typescript
interface TournamentRepository {
  findById(id: string): Promise<Tournament | null>;
  save(tournament: Tournament): Promise<void>;
  // ...
}
```

## Application Layer (Camada de Aplicação)

### Casos de Uso

Cada caso de uso representa uma operação do sistema:

- **RegisterUseCase**: Registro de novos usuários
- **CreateTournamentUseCase**: Criação de torneios
- **GenerateBracketUseCase**: Geração de chaveamento
- **UpdateMatchScoreUseCase**: Atualização de placares

### Estrutura de um Caso de Uso

```typescript
export class CreateTournamentUseCase {
  constructor(
    private tournamentRepository: TournamentRepository,
    private creditRepository: CreditRepository,
    private linkRepository: TournamentLinkRepository
  ) {}

  async execute(request: CreateTournamentRequest): Promise<CreateTournamentResponse> {
    // 1. Validações
    // 2. Busca entidades
    // 3. Executa regras de domínio
    // 4. Persiste mudanças
    // 5. Retorna resultado
  }
}
```

## Infrastructure Layer (Camada de Infraestrutura)

### Repositórios Implementados

Implementações concretas dos repositórios usando Drizzle ORM:

- `DrizzleUserRepository`
- `DrizzleTournamentRepository`
- `DrizzleMatchRepository`
- etc.

### Autenticação

Usando Lucia Auth com sessions HTTP-only:

```typescript
export const lucia = new Lucia(adapter, {
  sessionCookie: {
    attributes: {
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    },
  },
});
```

### Banco de Dados

PostgreSQL com Drizzle ORM:

```typescript
// schemas.ts
export const tournaments = pgTable('tournaments', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  // ...
});
```

## Interface Layer (Camada de Interface)

### Rotas HTTP

Organizadas por domínio:

- `auth.routes.ts`: Autenticação
- `tournament.routes.ts`: Torneios
- `credit.routes.ts`: Créditos e links
- `match.routes.ts`: Partidas
- `bet.routes.ts`: Palpites

### Middleware

- **authMiddleware**: Valida sessão e adiciona usuário ao contexto
- **errorHandler**: Trata erros e retorna respostas padronizadas
- **requireRole**: Verifica permissões de acesso

## Fluxo de uma Requisição

```
1. HTTP Request
   ↓
2. Middleware (auth, error handling)
   ↓
3. Route Handler
   ↓
4. Use Case
   ↓
5. Domain Entities (regras de negócio)
   ↓
6. Repository (interface)
   ↓
7. Repository Implementation (Drizzle)
   ↓
8. Database
```

## Feature Flags

Sistema de flags para controlar funcionalidades:

```typescript
interface TournamentFeatureFlags {
  paymentEnabled: boolean;           // Pagamentos ativos
  challengeEnabled: boolean;         // Sistema de desafios
  betsWithMoney: boolean;           // Apostas com dinheiro
  whatsappEnabled: boolean;         // Integração WhatsApp
  registrationExternalPayment: boolean; // Pix externo
  publicPredictions: boolean;       // Palpites públicos
}
```

Todas as flags começam como `false` por padrão.

## Chaveamento Automático

Algoritmo de geração de chaveamento:

1. **Embaralha jogadores** aleatoriamente
2. **Calcula byes** (quando número não é potência de 2)
3. **Gera primeira rodada** com confrontos
4. **Cria árvore** de eliminação
5. **Conecta partidas** (winner avança para nextMatch)

```
Exemplo com 6 jogadores:

Rodada 1 (Oitavas):
  J1 vs J2 → Vencedor vai para QF1
  J3 vs J4 → Vencedor vai para QF1
  J5 vs J6 → Vencedor vai para QF2
  J7 (bye) → Vai direto para QF2

Rodada 2 (Quartas):
  QF1: Vencedor J1xJ2 vs Vencedor J3xJ4
  QF2: Vencedor J5xJ6 vs J7

Rodada 3 (Final):
  Final: Vencedor QF1 vs Vencedor QF2
```

## Segurança

### Autenticação
- Sessions HTTP-only (não acessível via JavaScript)
- Cookies com SameSite=Lax
- Senhas hasheadas com Argon2

### Autorização
- Verificação de role em cada rota protegida
- Middleware `requireRole` para controle de acesso

### Validação
- Zod para validação de schemas
- Validação de CPF
- Sanitização de inputs

## Escalabilidade

A arquitetura suporta escalabilidade em múltiplas dimensões:

### Horizontal
- Statelessness: Servidor não mantém estado
- Sessions em cookies (não em memória)
- Banco de dados pode ser replicado

### Vertical
- Caching em múltiplas camadas
- Queries otimizadas com índices
- Paginação de resultados

## Testabilidade

Cada camada pode ser testada isoladamente:

```typescript
// Teste de domínio (sem dependências)
describe('Credit', () => {
  it('should not be available after expiration', () => {
    const credit = new Credit({
      expiresAt: new Date('2023-01-01'),
      // ...
    });
    expect(credit.isAvailable()).toBe(false);
  });
});

// Teste de use case (com repositórios mock)
describe('CreateTournamentUseCase', () => {
  it('should create tournament with valid credit', async () => {
    // Mock repositories
    // Execute use case
    // Assert result
  });
});
```

## Considerações Finais

Esta arquitetura foi projetada para:

1. **Durabilidade**: Código que dura anos sem refatorações massivas
2. **Manutenibilidade**: Fácil entender e modificar
3. **Testabilidade**: Alta cobertura de testes possível
4. **Escalabilidade**: Suporta crescimento sem reescrita
5. **Flexibilidade**: Novas funcionalidades sem quebrar existentes

A separação clara de responsabilidades garante que o sistema possa evoluir 
sem acoplamentos indesejados entre camadas.