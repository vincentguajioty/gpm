import axios from 'axios';
import { ajouterJeton } from 'helpers/renouvellementJeton';
import { gererSucces, gererErreur } from 'helpers/intercepteursAxios';

const instance = axios.create({
    withCredentials: true,
    baseURL: window.__ENV__.APP_BACKEND_URL,
});

// Jeton d'accès ajouté et renouvelé si besoin (un seul renouvellement à la fois par onglet), messages d'erreur communs
instance.interceptors.request.use(async (config) => {
    config.headers['Content-Type'] = 'multipart/form-data';
    return ajouterJeton(config);
});
instance.interceptors.response.use(gererSucces, gererErreur);

export { instance as AxiosUpload };
