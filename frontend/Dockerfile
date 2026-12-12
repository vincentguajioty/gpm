FROM node:26-alpine AS build-stage
WORKDIR /frontend

# Installation reproductible : versions exactes du lockfile
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .
# Build Vite : pas de cartes des sources (build.sourcemap: false dans vite.config.mjs), aucun script inline
RUN npm run build

FROM nginx:1.30-alpine

# Origine du backend autorisée par la CSP, à renseigner dans le docker-compose
# (valeur vide par défaut : sans elle, nginx refuserait de démarrer)
ENV BACKEND_ORIGIN=""

# nginx.conf est un modèle : l'image officielle y injecte les variables d'environnement au démarrage
COPY nginx.conf /etc/nginx/templates/default.conf.template
COPY --from=build-stage /frontend/build /usr/share/nginx/html

# env.js (configuration d'exécution) est monté au déploiement ; le healthcheck est défini dans le docker-compose
