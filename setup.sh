#!/bin/bash

echo "🎱 Plataforma Prime de Torneios de Sinuca - Setup"
echo "=================================================="
echo ""

# Verifica Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js não encontrado. Por favor, instale o Node.js 20+"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 20 ]; then
    echo "❌ Node.js 20+ é necessário. Versão atual: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detectado"
echo ""

# Setup Backend
echo "📦 Configurando Backend..."
cd backend

if [ ! -f .env ]; then
    cp .env.example .env
    echo "✅ Arquivo .env criado a partir do exemplo"
    echo "⚠️  Por favor, edite o arquivo .env com suas configurações de banco de dados"
else
    echo "✅ Arquivo .env já existe"
fi

echo "📥 Instalando dependências do backend..."
npm install

echo ""
echo "📝 Para executar as migrações do banco de dados, execute:"
echo "   cd backend && npm run db:migrate"
echo ""

cd ..

# Setup Frontend
echo "📦 Configurando Frontend..."
cd frontend

if [ ! -f .env.local ]; then
    cp .env.local.example .env.local
    echo "✅ Arquivo .env.local criado a partir do exemplo"
else
    echo "✅ Arquivo .env.local já existe"
fi

echo "📥 Instalando dependências do frontend..."
npm install

cd ..

echo ""
echo "=================================================="
echo "✅ Setup concluído!"
echo ""
echo "🚀 Para iniciar o projeto:"
echo ""
echo "1. Configure o banco de dados PostgreSQL"
echo "2. Edite backend/.env com suas credenciais"
echo "3. Execute as migrações: cd backend && npm run db:migrate"
echo "4. Inicie o backend: cd backend && npm run dev"
echo "5. Em outro terminal, inicie o frontend: cd frontend && npm run dev"
echo ""
echo "📖 Acesse: http://localhost:3000"
echo "=================================================="