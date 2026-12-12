// Configuration ESLint 10 (format « flat ») : vérifie le code (erreurs, règles de React et des hooks).
// La mise en forme n'est pas son affaire : elle est confiée à Prettier (.prettierrc.json), et eslint-config-prettier
// désactive les règles qui pourraient entrer en conflit avec lui.
// Usage : npm run lint
import js from '@eslint/js';
import globals from 'globals';
import eslintReact from '@eslint-react/eslint-plugin';
import reactHooks from 'eslint-plugin-react-hooks';
import prettier from 'eslint-config-prettier';

export default [
    { ignores: ['build/', 'node_modules/', 'public/'] },

    js.configs.recommended,
    eslintReact.configs.recommended,
    reactHooks.configs.flat.recommended,
    // Les règles des hooks sont celles du plugin officiel de React : leurs doublons dans @eslint-react sont désactivés
    {
        rules: Object.fromEntries(
            [
                'error-boundaries',
                'exhaustive-deps',
                'purity',
                'rules-of-hooks',
                'set-state-in-effect',
                'set-state-in-render',
                'static-components',
                'unsupported-syntax',
                'use-memo',
            ].map((regle) => ['@eslint-react/' + regle, 'off']),
        ),
    },

    // Code de l'application, exécuté dans le navigateur
    {
        files: ['src/**/*.{js,jsx}'],
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            globals: { ...globals.browser },
            parserOptions: { ecmaFeatures: { jsx: true } },
        },
        rules: {
            // Une variable écartée d'un objet par déstructuration ({ a, ...reste }) sert justement à ne pas la transmettre : ce n'est pas du code mort
            'no-unused-vars': ['error', { ignoreRestSiblings: true }],
        },
    },

    // Scripts d'outillage, exécutés par Node
    {
        files: ['*.mjs', 'scripts/**/*.mjs'],
        languageOptions: { globals: { ...globals.node } },
    },

    prettier,
];
