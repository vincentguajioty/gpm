FROM node:26-alpine

ENV NODE_ENV=production

WORKDIR /backend

# Installation reproductible : versions exactes du lockfile, sans les dépendances de développement
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund && npm cache clean --force

# .env, clé DKIM, logs, temp et uploads sont exclus par .dockerignore : ils sont montés au déploiement
COPY --chown=node:node . .

USER node

EXPOSE 3001

# Le healthcheck est défini dans le docker-compose de déploiement
CMD ["node", "index.js"]
