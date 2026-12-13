/**
 * @file Point d'entrée de l'application : contrôle de la configuration d'exécution (`env.js`), icônes,
 * titre de l'onglet, rechargement après un déploiement, puis rendu de {@link Main} (réglages du thème, configuration du
 * backend) autour de {@link App}, avec les notifications (react-toastify, en haut au centre, 3 secondes).
 */

// Contrôle de la configuration d'exécution (env.js), avant tout module qui lit window.__ENV__
import 'helpers/verifierConfiguration';
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import Main from './Main';
import 'helpers/initFA';
import activerRechargementApresDeploiement from 'helpers/rechargementApresDeploiement';

import { ToastContainer } from 'react-toastify';

// Titre de l'onglet : nom de l'application défini dans env.js (auparavant posé par un script inline de index.html,
// incompatible avec la CSP)
document.title = window.__ENV__.APP_NAME;

// Pages chargées à la demande : rechargement si leurs fichiers ont disparu après un déploiement
activerRechargementApresDeploiement();

const container = document.getElementById('main');
const root = createRoot(container);

root.render(
    <React.StrictMode>
        <ToastContainer
            theme="light"
            position="top-center"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop={true}
            rtl={false}
            pauseOnFocusLoss={false}
            draggable
            draggablePercent={60}
            pauseOnHover
            limit={5}
        />
        <Main>
            <App />
        </Main>
    </React.StrictMode>,
);
