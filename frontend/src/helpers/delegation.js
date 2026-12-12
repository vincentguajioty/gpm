import axios from 'axios';
import HabilitationService from 'services/habilitationsService';

// Fin d'une délégation : la session ouverte au nom de l'autre utilisateur est fermée côté serveur (avant : elle restait
// valable jusqu'à son expiration), puis la session initiale de l'administrateur est rétablie. Si la délégation n'a pas
// abouti (jeton courant = jeton initial), seule la session initiale est rétablie.
export const fermerSessionDeleguee = async () => {
    const jetonDelegue = HabilitationService.token;
    const delegationEtablie = jetonDelegue && jetonDelegue !== HabilitationService.tokenInitial;
    HabilitationService.backToInitialSession();
    if (delegationEtablie) {
        try {
            await axios.post(window.__ENV__.APP_BACKEND_URL + '/dropSession', {
                jwtToken: jetonDelegue,
            });
        } catch (error) {
            console.log(error);
        }
    }
};
