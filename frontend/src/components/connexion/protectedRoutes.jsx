import { Navigate, Outlet } from 'react-router';

import HabilitationService from 'services/habilitationsService';

// Accès réservé aux utilisateurs connectés, vérifié à chaque rendu (avant : vérifié dans un effet, après un premier
// rendu de la page demandée, qui partait alors sans jeton)
const ProtectedRoutes = () => {
    return HabilitationService.token ? <Outlet /> : <Navigate to="/" />;
};

export default ProtectedRoutes;
