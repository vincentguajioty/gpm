import axios from 'axios';
import dayjs from 'helpers/dates';
import { ajouterJeton } from 'helpers/renouvellementJeton';
import { gererSucces, gererErreur } from 'helpers/intercepteursAxios';

/**
 * Transformation des données envoyées : chaque `Date`, à toute profondeur (tableaux, objets), devient un texte
 * `AAAA-MM-JJ HH:mm:ss` (heure locale), le format attendu par MariaDB.
 *
 * @param {*} data Données de la requête.
 * @returns {*} Données transformées.
 */
const dateTransformer = (data) => {
    if (data instanceof Date) {
        // do your specific formatting here
        return dayjs(data).format('YYYY-MM-DD HH:mm:ss');
    }
    if (Array.isArray(data)) {
        return data.map((val) => dateTransformer(val));
    }
    if (typeof data === 'object' && data !== null) {
        return Object.fromEntries(
            Object.entries(data).map(([key, val]) => [key, dateTransformer(val)]),
        );
    }
    return data;
};

/**
 * Client HTTP du backend (exporté sous le nom `Axios`) : adresse `APP_BACKEND_URL` de `env.js`, cookies envoyés,
 * jeton d'accès ajouté (et renouvelé au besoin) à chaque requête ({@link ajouterJeton}), dates (`Date`) envoyées au
 * format `AAAA-MM-JJ HH:mm:ss`, notifications communes ({@link gererSucces}, {@link gererErreur}). Pour les
 * fichiers : `AxiosUpload`.
 *
 * @example
 * const reponse = await Axios.post('lots/getOneLot', { idLot });
 * // erreur non affichée par l'intercepteur (l'appelant la traite) :
 * await Axios.get('getConfig', { gestionErreurGlobale: false });
 */
const instance = axios.create({
    withCredentials: true,
    baseURL: window.__ENV__.APP_BACKEND_URL,
    transformRequest: [dateTransformer].concat(axios.defaults.transformRequest),
});

// Jeton d'accès ajouté et renouvelé si besoin (un seul renouvellement à la fois par onglet), messages d'erreur communs
instance.interceptors.request.use(async (config) => {
    return ajouterJeton(config);
});
instance.interceptors.response.use(gererSucces, gererErreur);

export { instance as Axios };
