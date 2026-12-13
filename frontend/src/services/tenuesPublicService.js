/**
 * Jeton de l'espace public « Ma tenue » (consultation des tenues affectées, demandes d'échange et de prêt), obtenu
 * avec un code reçu par mail (page `demandeToken` : `requestAuthentification` puis `authenticateWithCode`). Gardé en
 * stockage de session (perdu à la fermeture de l'onglet) et envoyé (`publicToken`) avec chaque requête de cet espace ;
 * `disconnect()` l'efface.
 */
const TenuesPublicService = {
    tenuesPublicToken: sessionStorage.getItem('tenuesPublicToken'),
    tenuesPublicTokenValidUntil: sessionStorage.getItem('tenuesPublicTokenValidUntil'),

    setTenuesPublicToken: function (tok) {
        this.tenuesPublicToken = tok;
        sessionStorage.setItem('tenuesPublicToken', tok);
    },
    setTenuesPublicTokenValidUntil: function (timeLimit) {
        this.tenuesPublicTokenValidUntil = timeLimit;
        sessionStorage.setItem('tenuesPublicTokenValidUntil', timeLimit);
    },

    disconnect: function () {
        sessionStorage.removeItem('tenuesPublicToken');
        sessionStorage.removeItem('tenuesPublicTokenValidUntil');

        delete this.tenuesPublicToken;
        delete this.tenuesPublicTokenValidUntil;
    },
};

export default TenuesPublicService;
