// Configuration ESLint 10 (format « flat ») : vérifie le code du backend (Node.js, modules CommonJS).
// La mise en forme n'est pas son affaire : elle est confiée à Prettier (.prettierrc.json, identique aux fronts), et
// eslint-config-prettier désactive les règles qui pourraient entrer en conflit avec lui.
// Usage : npm run lint
import js from '@eslint/js';
import globals from 'globals';
import prettier from 'eslint-config-prettier';

export default [
    { ignores: ['node_modules/', 'logs/', 'temp/', 'uploads/', 'templates/'] },

    js.configs.recommended,

    {
        files: ['**/*.js'],
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'commonjs',
            globals: { ...globals.node },
        },
        rules: {
            // { motDePasse, mfaSecret, ...reste } : les propriétés nommées servent à les EXCLURE de « reste »
            // (données jamais renvoyées au client) ; elles ne sont pas inutilisées.
            'no-unused-vars': ['error', { ignoreRestSiblings: true }],
        },
    },

    // Configuration ESLint elle-même : module ES
    {
        files: ['eslint.config.mjs'],
        languageOptions: { sourceType: 'module', globals: { ...globals.node } },
    },

    prettier,
];
