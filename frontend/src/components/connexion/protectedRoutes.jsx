import { Navigate, Outlet } from 'react-router';

import HabilitationService from 'services/habilitationsService';

/**
 * Garde des routes réservées aux utilisateurs connectés : affiche les routes enfants (`<Outlet />`) si un jeton est
 * enregistré, sinon redirige vers l'espace public (`/`). La présence du jeton est lue à chaque rendu (avant : vérifiée
 * dans un effet, après un premier rendu de la page demandée, qui partait alors sans jeton). Les droits de chaque page
 * restent vérifiés par le backend.
 */
const ProtectedRoutes = () => {
    return HabilitationService.token ? <Outlet /> : <Navigate to="/" />;
};

export default ProtectedRoutes;
