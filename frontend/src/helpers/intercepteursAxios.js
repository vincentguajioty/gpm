import { toast } from 'react-toastify';
import HabilitationService from 'services/habilitationsService';

/**
 * Intercepteur des réponses réussies de `Axios` et `AxiosUpload` : notification « Enregistré ! » sur un 201 (les
 * routes d'enregistrement du backend répondent 201).
 *
 * @param {import('axios').AxiosResponse} response
 * @returns {import('axios').AxiosResponse} La réponse, inchangée.
 */
export const gererSucces = (response) => {
    if (response.status === 201) {
        toast.success('Enregistré !');
    }
    return response;
};

/**
 * Intercepteur des erreurs de `Axios` et `AxiosUpload` : notification adaptée (serveur injoignable, 403, 409 avec le
 * message du serveur, 413, 415, 429 hors connexion, autre), déconnexion sur un 401. Une requête envoyée avec l'option
 * `gestionErreurGlobale: false` traite elle-même ses erreurs (rien n'est affiché). L'erreur est toujours transmise à
 * l'appelant.
 *
 * @param {import('axios').AxiosError} error
 * @returns {Promise<never>}
 */
export const gererErreur = (error) => {
    // Requête qui traite elle-même ses erreurs, comme le chargement de la configuration au démarrage
    if (error.config && error.config.gestionErreurGlobale === false) {
        return Promise.reject(error);
    }
    // Pas de réponse du serveur (réseau coupé, serveur arrêté, CORS) : error.response est absent
    // (avant : exception sur error.response.status)
    if (!error.response) {
        toast.error('Le serveur est injoignable, veuillez réessayer.');
        return Promise.reject(error);
    }
    switch (error.response.status) {
        case 401:
            HabilitationService.disconnect();
            break;

        case 403:
            toast.warning("Vous n'êtes pas habilité à effectuer cette action.");
            break;

        case 409:
            // Conflit avec une donnée existante (ex. article du catalogue déjà en stock) : message du serveur
            toast.warning(
                (error.response.data && error.response.data.message) || 'Cet élément existe déjà.',
            );
            break;

        case 413:
            toast.error('Le fichier est trop volumineux.');
            break;

        case 415:
            toast.error("Ce type de fichier n'est pas accepté.");
            break;

        case 429:
            // Le formulaire de connexion affiche lui-même le message
            if (!error.config || error.config.url !== 'login') {
                toast.warning(
                    (error.response.data && error.response.data.message) ||
                        'Trop de tentatives, veuillez réessayer plus tard',
                );
            }
            break;

        default:
            toast.error('Une erreur est survenue (' + error + ')');
            break;
    }
    return Promise.reject(error);
};
