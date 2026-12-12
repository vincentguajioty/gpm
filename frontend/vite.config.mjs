import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const src = path
    .resolve(import.meta.dirname, 'src')
    .split(path.sep)
    .join('/');

// Imports absolus depuis src/ (« components/… », « helpers/… », « App »…), comme le permettait CRA
// avec "baseUrl": "src" (jsconfig.json, conservé pour l'éditeur). Un alias par entrée de premier niveau de src/.
const aliasDepuisSrc = fs
    .readdirSync(src)
    .map((nom) => nom.replace(/\.(jsx?|json)$/, ''))
    .filter((nom) => nom !== 'index')
    .map((nom) => ({ find: new RegExp(`^${nom}(?=/|$)`), replacement: `${src}/${nom}` }));

// Port du serveur de développement : celui attendu par le CORS du backend de développement
const PORT_DEV = 3000;

export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: aliasDepuisSrc,
    },
    server: {
        port: PORT_DEV,
        strictPort: true,
        // Écoute sur le réseau local (accès par l'adresse IP du poste), comme le faisait CRA
        host: true,
    },
    preview: {
        port: PORT_DEV,
        strictPort: true,
        host: true,
    },
    build: {
        // Dossier attendu par le Dockerfile
        outDir: 'build',
        // Le code source n'est jamais publié en production
        sourcemap: false,
    },
});
