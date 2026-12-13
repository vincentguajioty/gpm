const brcypt = require('bcryptjs');
const logger = require('../winstonLogger');
const fonctionsLDAP = require('../helpers/fonctionsLDAP');

// Authentification par l'annuaire (helpers/annuaire.js) : mot de passe vide, identifiant invalide (dont « @ »),
// identifiants faux ou annuaire inutilisable valent refus ; toute erreur inattendue aussi
const ldapUserLogin = async (identifiant, motDePasse) => {
    try {
        return await fonctionsLDAP.authentifier(identifiant, motDePasse);
    } catch (error) {
        logger.error(error);
        return false;
    }
};

// Mot de passe local. Refus (et non erreur 500) pour une saisie vide ou un compte sans mot de passe local
const localUserLogin = async (motDePasse, selectedUser) => {
    if (typeof motDePasse !== 'string' || motDePasse.length === 0) {
        return false;
    }
    if (
        !selectedUser ||
        typeof selectedUser.motDePasse !== 'string' ||
        selectedUser.motDePasse.length === 0
    ) {
        return false;
    }
    const mdpAvecSels = process.env.LOCAL_SELS_PRE + motDePasse + process.env.LOCAL_SELS_POST;
    return await brcypt.compare(mdpAvecSels, selectedUser.motDePasse);
};

// Hachage d'un mot de passe local (sels du .env)
const hacherMotDePasse = async (motDePasse) => {
    const mdpAvecSels = process.env.LOCAL_SELS_PRE + motDePasse + process.env.LOCAL_SELS_POST;
    return await brcypt.hash(mdpAvecSels, parseInt(process.env.BCRYPT_SALTROUND));
};

module.exports = {
    ldapUserLogin,
    localUserLogin,
    hacherMotDePasse,
};
