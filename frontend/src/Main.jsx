import { useCallback, useReducer, useState } from 'react';
import { Button } from 'react-bootstrap';
import AppContext from 'context/Context';
import { settings } from './config';
import { getColor, getItemFromStore } from 'helpers/utils';
import { configReducer } from './reducers/configReducer';
import useToggleStyle from './hooks/useToggleStyle';
import useChargement from './hooks/useChargement';

import ConfigurationService from 'services/configurationService';
import { Axios } from 'helpers/axios';

/**
 * Racine de l'application : réglages du thème (`AppContext`, conservés dans le stockage local), feuille du thème,
 * configuration du backend (`getConfig`) chargée avant tout affichage. Si le backend est injoignable, écran
 * « L'application ne peut pas démarrer » avec un bouton « Réessayer » (repris de Neptune).
 *
 * @param {object} props
 * @param {React.ReactNode} props.children Application (`<App />`).
 */
const Main = (props) => {
    const configState = {
        isFluid: getItemFromStore('isFluid', settings.isFluid),
        isRTL: getItemFromStore('isRTL', settings.isRTL),
        isDark: getItemFromStore('isDark', settings.isDark),
        navbarPosition: getItemFromStore('navbarPosition', settings.navbarPosition),
        disabledNavbarPosition: [],
        isNavbarVerticalCollapsed: getItemFromStore(
            'isNavbarVerticalCollapsed',
            settings.isNavbarVerticalCollapsed,
        ),
        navbarStyle: getItemFromStore('navbarStyle', settings.navbarStyle),
        currency: settings.currency,
        showBurgerMenu: settings.showBurgerMenu,
        showSettingPanel: false,
        navbarCollapsed: false,
    };

    const [config, configDispatch] = useReducer(configReducer, configState);
    const [echecConfigBO, setEchecConfigBO] = useState(false);

    const { isLoaded } = useToggleStyle(config.isRTL, config.isDark, configDispatch);

    const setConfig = (key, value) => {
        configDispatch({
            type: 'SET_CONFIG',
            payload: {
                key,
                value,
                setInStore: [
                    'isFluid',
                    'isRTL',
                    'isDark',
                    'navbarPosition',
                    'isNavbarVerticalCollapsed',
                    'navbarStyle',
                ].includes(key),
            },
        });
    };

    // Configuration fournie par le backend, indispensable avant d'afficher l'application.
    // En cas d'échec, un écran dédié propose de réessayer (sans lui, l'écran restait vide indéfiniment).
    const getConfigFromBO = useCallback(async (estActif) => {
        try {
            const response = await Axios.get('getConfig', { gestionErreurGlobale: false });
            if (estActif()) {
                ConfigurationService.setConfig(response.data);
            }
        } catch (error) {
            console.error(error);
            if (estActif()) {
                setEchecConfigBO(true);
            }
        }
    }, []);
    const { chargement: chargementConfigBO, recharger: rechargerConfigBO } =
        useChargement(getConfigFromBO);
    const reessayer = () => {
        setEchecConfigBO(false);
        rechargerConfigBO();
    };

    if (isLoaded && echecConfigBO) {
        return (
            <main
                role="alert"
                className="d-flex flex-column align-items-center justify-content-center min-vh-100 px-3 text-center"
            >
                <h1 className="fs-2">L'application ne peut pas démarrer</h1>
                <p>
                    Le serveur de l'application ne répond pas. Vérifiez votre connexion, puis
                    réessayez. Si le problème persiste, merci de prévenir l'administrateur de
                    l'application.
                </p>
                <Button
                    variant="primary"
                    onClick={reessayer}
                >
                    Réessayer
                </Button>
            </main>
        );
    }

    if (!isLoaded || chargementConfigBO) {
        return (
            <div
                style={{
                    position: 'fixed',
                    top: 0,
                    right: 0,
                    bottom: 0,
                    left: 0,
                    backgroundColor: config.isDark ? getColor('dark') : getColor('light'),
                }}
            />
        );
    }

    return <AppContext value={{ config, setConfig, configDispatch }}>{props.children}</AppContext>;
};

export default Main;
