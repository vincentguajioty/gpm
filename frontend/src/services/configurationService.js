/**
 * Configuration renvoyée par le backend au démarrage (`GET getConfig`, chargée par `Main.jsx`) : modules activés,
 * maintenance, adresse du site…, gardée en stockage de session pour l'onglet.
 *
 * @example
 * if (ConfigurationService.config['consommation_benevoles']) { … }
 */
const ConfigurationService = {
    config: sessionStorage.getItem('config')
        ? JSON.parse(sessionStorage.getItem('config'))
        : undefined,

    setConfig: function (config) {
        this.config = config;
        sessionStorage.setItem('config', JSON.stringify(config));
    },
};

export default ConfigurationService;
