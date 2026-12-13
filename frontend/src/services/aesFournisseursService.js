/**
 * Jeton de déverrouillage des « informations chiffrées » (AES) des fournisseurs, obtenu en saisissant la clé (fiche
 * d'un fournisseur, ou onglet AES de la configuration générale, où elle peut aussi être créée ou changée), puis envoyé
 * (`aesToken`) pour lire ou modifier ces données. Gardé en stockage de session (perdu à la fermeture de l'onglet), avec
 * sa date de fin (`aesTokenValidUntil`).
 */
const AesFournisseursService = {
    aesToken: sessionStorage.getItem('aesToken'),
    aesTokenValidUntil: sessionStorage.getItem('aesTokenValidUntil'),

    setAesToken: function (tok) {
        this.aesToken = tok;
        sessionStorage.setItem('aesToken', tok);
    },
    setAesTokenValidUntil: function (timeLimit) {
        this.aesTokenValidUntil = timeLimit;
        sessionStorage.setItem('aesTokenValidUntil', timeLimit);
    },
};

export default AesFournisseursService;
