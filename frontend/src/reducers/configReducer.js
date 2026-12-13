import { settings } from 'config';
import { setItemToStore } from 'helpers/utils';

/**
 * Réducteur des réglages du thème (`AppContext`, `Main.jsx`) :
 * - `SET_CONFIG` (`payload : { key, value, setInStore }`) : modifie un réglage, et l'enregistre dans le stockage
 *   local si `setInStore` ;
 * - `REFRESH` : nouvel objet d'état identique (force un nouveau rendu, après un changement de mode jour / nuit) ;
 * - `RESET` : vide le stockage local et revient aux réglages par défaut (`settings` de `config.js`) ; inutilisé.
 *
 * @param {object} state Réglages courants.
 * @param {{type: 'SET_CONFIG'|'REFRESH'|'RESET', payload?: object}} action
 * @returns {object} Nouveaux réglages.
 */
export const configReducer = (state, action) => {
    const { type, payload } = action;
    switch (type) {
        case 'SET_CONFIG':
            if (payload.setInStore) {
                setItemToStore(payload.key, payload.value);
            }
            return {
                ...state,
                [payload.key]: payload.value,
            };
        case 'REFRESH':
            return {
                ...state,
            };
        case 'RESET':
            localStorage.clear();
            return {
                ...state,
                ...settings,
            };
        default:
            return state;
    }
};
