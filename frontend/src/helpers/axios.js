import axios from 'axios';
import type { AxiosRequestTransformer } from 'axios';
import moment from 'moment';
import { ajouterJeton } from 'helpers/renouvellementJeton';
import { gererSucces, gererErreur } from 'helpers/intercepteursAxios';

const dateTransformer: AxiosRequestTransformer = data => {
    if (data instanceof Date) {
      // do your specific formatting here
      return moment(data).format("YYYY-MM-DD HH:mm:ss")
    }
    if (Array.isArray(data)) {
      return data.map(val => dateTransformer(val))
    }
    if (typeof data === "object" && data !== null) {
      return Object.fromEntries(Object.entries(data).map(([ key, val ]) =>
        [ key, dateTransformer(val) ]))
    }
    return data
}

const instance = axios.create({
    withCredentials: true,
    baseURL: window.__ENV__.APP_BACKEND_URL,
    transformRequest: [ dateTransformer ].concat(axios.defaults.transformRequest)
});


// Jeton d'accès ajouté et renouvelé si besoin (un seul renouvellement à la fois par onglet), messages d'erreur communs
instance.interceptors.request.use(async (config) => {
    return ajouterJeton(config);
});
instance.interceptors.response.use(gererSucces, gererErreur);

export { instance as Axios };