import axios from 'axios';
import HabilitationService from 'services/habilitationsService';

/**
 * Fin d'une délégation (connexion d'un administrateur en tant qu'un autre utilisateur) : la session ouverte au nom de
 * l'autre utilisateur est fermée côté serveur (`POST dropSession` ; avant : elle restait valable jusqu'à son
 * expiration), puis la session initiale de l'administrateur est rétablie
 * (`HabilitationService.backToInitialSession()`). Si la délégation n'a pas abouti (jeton courant = jeton initial),
 * seule la session initiale est rétablie. Une erreur du serveur est écrite dans la console, sans bloquer le retour.
 *
 * @returns {Promise<void>}
 *
 * @example
 * // Barre du haut : « Retour à la session initiale »
 * await fermerSessionDeleguee();
 * location.reload();
 */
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
