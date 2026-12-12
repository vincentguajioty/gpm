/**
 * @file Vérifie, avant tout le reste, que la configuration d'exécution est chargée : `public/env.js` en
 * développement, fichier monté sur `/usr/share/nginx/html/env.js` en production. Elle définit `window.__ENV__`.
 * Ce module est importé en tout premier par `index.jsx`, car plusieurs modules lisent `window.__ENV__` dès leur
 * chargement (axios…). Sans configuration, un message explicite remplace la page blanche, et l'erreur levée
 * interrompt le chargement de l'application. Repris de Neptune et suiviMSC.
 */
const configuration = window.__ENV__;

if (configuration === null || typeof configuration !== 'object') {
    const titre = document.createElement('h1');
    titre.textContent = "L'application ne peut pas démarrer";
    titre.style.fontSize = '1.5rem';

    const explication = document.createElement('p');
    explication.textContent =
        "Sa configuration d'exécution (fichier env.js) n'a pas pu être chargée. Merci de prévenir l'administrateur de l'application.";

    const message = document.createElement('div');
    message.setAttribute('role', 'alert');
    message.style.fontFamily = 'sans-serif';
    message.style.maxWidth = '40rem';
    message.style.margin = '15vh auto';
    message.style.padding = '0 1rem';
    message.style.color = '#344050';
    message.append(titre, explication);
    document.getElementById('main').replaceChildren(message);

    throw new Error(
        "Configuration d'exécution absente : env.js n'a pas été chargé (window.__ENV__ non défini).",
    );
}
