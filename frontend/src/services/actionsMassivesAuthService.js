/**
 * Jeton d'accès aux actions massives (Paramètres > Actions massives), obtenu après une nouvelle saisie du mot de passe
 * (`POST actionsmassives/authenticateForAM`), puis envoyé (`amToken`) avec chaque action massive. Gardé en stockage de
 * session (perdu à la fermeture de l'onglet), avec sa date de fin (`amTokenValidUntil`) : les actions ne sont proposées
 * qu'avant cette date.
 */
const ActionsMassivesService = {
    amToken: sessionStorage.getItem('amToken'),
    amTokenValidUntil: sessionStorage.getItem('amTokenValidUntil'),

    setAmToken: function (tok) {
        this.amToken = tok;
        sessionStorage.setItem('amToken', tok);
    },
    setAmTokenValidUntil: function (timeLimit) {
        this.amTokenValidUntil = timeLimit;
        sessionStorage.setItem('amTokenValidUntil', timeLimit);
    },
};

export default ActionsMassivesService;
