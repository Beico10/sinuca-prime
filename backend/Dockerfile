FROM node:20-alpine

WORKDIR /app

# Instala dependências
COPY package*.json ./
RUN npm ci

# Copia código fonte
COPY . .

# Build
RUN npm run build

# Expõe porta
EXPOSE 3001

# Comando de inicialização
CMD ["npm", "start"]