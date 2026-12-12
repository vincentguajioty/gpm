import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import Main from './Main';
import 'helpers/initFA';

import { ToastContainer } from 'react-toastify';

// Titre de l'onglet (auparavant posé par un script inline de index.html, incompatible avec la CSP)
document.title = window.__ENV__?.APP_NAME ?? '';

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
