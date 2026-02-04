# Plataforma Prime de Torneios de Sinuca

SaaS de infraestrutura digital para profissionalizar torneios de sinuca (bilhar) no Brasil.

## 🎯 Visão do Produto

A Plataforma Prime é um sistema completo para gestão de torneios de sinuca, oferecendo:

- **Centralização**: Inscrições, chaveamento, partidas e palpites em um só lugar
- **Profissionalização**: Ferramentas modernas para organizadores
- **Engajamento**: Sistema de palpites para criar audiência qualificada
- **Escalabilidade**: Arquitetura preparada para milhares de torneios simultâneos

## 🧱 Stack Tecnológica

### Backend
- **Runtime**: Node.js / Bun
- **Framework**: Hono (HTTP Framework)
- **Linguagem**: TypeScript
- **ORM**: Drizzle ORM
- **Banco de Dados**: PostgreSQL
- **Autenticação**: Lucia Auth

### Frontend
- **Framework**: Next.js 15 (App Router)
- **Linguagem**: TypeScript
- **Estilização**: Tailwind CSS
- **Componentes**: shadcn/ui + Radix UI
- **State Management**: Zustand

## 🏗️ Arquitetura

O projeto segue **Clean Architecture** com separação clara em camadas:

```
backend/
├── src/
│   ├── domain/          # Entidades e regras de negócio
│   ├── application/     # Casos de uso
│   ├── infrastructure/  # Banco, auth, repositórios
│   └── interface/       # HTTP routes, middleware
```

## 🚀 Como Executar

### Pré-requisitos
- Node.js 20+
- PostgreSQL 14+
- npm ou yarn

### Backend

```bash
cd backend
npm install

# Configure o .env
cp .env.example .env
# Edite .env com suas configurações

# Execute as migrações
npm run db:migrate

# Inicie o servidor
npm run dev
```

### Frontend

```bash
cd frontend
npm install

# Configure o .env.local
cp .env.local.example .env.local

# Inicie o servidor
npm run dev
```

## 👥 Perfis de Usuário

### Master (Plataforma)
- Cria créditos de torneio
- Gera links únicos para organizadores
- Visualiza todos os torneios
- Controla feature flags globais

### Organizador (Admin do Torneio)
- Usa 1 crédito = 1 torneio
- Configura evento (nome, local, data, premiação)
- Controla inscrições e confirma pagamentos
- Gerencia partidas e placares
- Gera chaveamento automático

### Usuário / Jogador / Público
- Cadastro único global
- Inscreve-se em torneios
- Faz palpites em partidas
- Acompanha resultados

## 🚦 Feature Flags

Todas as funcionalidades são controladas por flags:

```typescript
{
  paymentEnabled: false,           // Pagamentos ativos
  challengeEnabled: false,         // Sistema de desafios
  betsWithMoney: false,           // Apostas com dinheiro real
  whatsappEnabled: false,         // Integração WhatsApp
  registrationExternalPayment: true, // Pix externo para inscrições
  publicPredictions: false,       // Palpites públicos
}
```

**Nenhuma funcionalidade de pagamento está ativa por padrão.**

## 💰 Modelo de Negócio

### Fluxo de Venda por Link

1. **Master cria Crédito**
2. **Master gera Link Único** (com expiração opcional)
3. **Organizador acessa o link** e cria o torneio
4. **Crédito é consumido** automaticamente
5. **Link fica permanentemente bloqueado**

### Inscrição de Jogadores (Pix Externo)

1. Organizador define valor da inscrição e chave Pix
2. Jogador se cadastra e informa CPF
3. Jogador paga **fora da plataforma** via Pix
4. Jogador marca "já paguei" na plataforma
5. Organizador confirma manualmente

> ⚠️ **Aviso Legal**: "A plataforma não recebe, não intermedia e não garante pagamentos realizados via Pix."

## 🧮 Chaveamento Automático

O sistema gera confrontos automaticamente:

- Eliminação simples (mata-mata)
- Embaralhamento aleatório de jogadores
- Suporte a "byes" (quando número de jogadores não é potência de 2)
- Avanço automático de vencedores
- Suporte a múltiplas rodadas até a final

## 📝 Estrutura do Banco de Dados

### Entidades Principais

- **users**: Usuários da plataforma
- **credits**: Créditos para criação de torneios
- **tournament_links**: Links únicos para resgate
- **tournaments**: Torneios
- **players**: Inscrições de jogadores em torneios
- **matches**: Partidas
- **bets**: Palpites
- **sessions**: Sessões de autenticação

## 🔒 Segurança

- Autenticação com sessions HTTP-only
- Senhas hasheadas com Argon2 (via Oslo)
- Validação de CPF
- CORS configurado
- SQL Injection protegido via Drizzle ORM
- XSS protegido pelo React

## 📊 Relatórios

O sistema prepara estrutura para relatórios pós-evento:

- Lista de inscritos
- Resultados das partidas
- Estatísticas de palpites
- Engajamento da audiência

## 🛣️ Roadmap

### MVP (Atual)
- [x] Autenticação
- [x] CRUD de torneios
- [x] Inscrições com Pix externo
- [x] Chaveamento automático
- [x] Controle de placares
- [x] Palpites (sem dinheiro)
- [x] Ranking de palpiteiros

### Futuro
- [ ] Pagamentos integrados (Stripe/Pix)
- [ ] Integração WhatsApp
- [ ] App mobile
- [ ] Streaming de partidas
- [ ] Sistema de desafios
- [ ] Estatísticas avançadas

## 📄 Licença

Este projeto é proprietário. Todos os direitos reservados.

---

**Plataforma Prime de Torneios de Sinuca** - Profissionalizando o sinuca brasileiro 🎱