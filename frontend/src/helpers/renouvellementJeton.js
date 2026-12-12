import axios from 'axios';
import dayjs from 'helpers/dates';
import HabilitationService from 'services/habilitationsService';

// Renouvellement en cours dans cet onglet : les requêtes parallèles attendent le même résultat au lieu d'envoyer
// chacune le jeton de renouvellement (qui n'est valable qu'une fois : le serveur le remplace à chaque renouvellement).
// Repris de Neptune.
let renouvellementEnCours = null;

const jetonExpire = () =>
    dayjs(HabilitationService.tokenValidUntil).subtract(1, 'second') <= dayjs(new Date());

const renouveler = async () => {
    const response = await axios.post(window.__ENV__.APP_BACKEND_URL + '/refreshToken', {
        refreshToken: HabilitationService.refreshToken,
    });
    if (response.data.auth !== true) {
        throw new Error('Renouvellement refusé');
    }
    HabilitationService.setToken(response.data.token);
    HabilitationService.setTokenValidUntil(response.data.tokenValidUntil);
    HabilitationService.setRefreshToken(response.data.refreshToken);
    HabilitationService.setHabilitations(response.data.habilitations);
    return response.data.token;
};

// Jeton d'accès utilisable pour la prochaine requête (renouvelé s'il est expiré), ou undefined si non connecté.
// Un autre onglet a pu renouveler entre-temps : les valeurs sont relues dans le stockage partagé.
const jetonAccesValide = async () => {
    if (!HabilitationService.token) {
        return undefined;
    }
    if (!jetonExpire()) {
        return HabilitationService.token;
    }
    if (renouvellementEnCours === null) {
        renouvellementEnCours = renouveler().finally(() => {
            renouvellementEnCours = null;
        });
    }
    return renouvellementEnCours;
};

// Intercepteur des requêtes de Axios et AxiosUpload : ajoute le jeton d'accès (en-tête x-access-token), renouvelé
// s'il est expiré. Un renouvellement refusé (session fermée) déconnecte l'utilisateur.
export const ajouterJeton = async (config) => {
    try {
        const jeton = await jetonAccesValide();
        if (jeton) {
            config.headers['x-access-token'] = jeton;
        }
    } catch (error) {
        if (error.response && error.response.status === 401) {
            HabilitationService.disconnect();
        }
        throw error;
    }
    return config;
};
