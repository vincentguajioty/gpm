const brcypt = require('bcryptjs');
const logger = require('../winstonLogger');
const axios = require('axios');
const fonctionsLDAP = require('../helpers/fonctionsLDAP');

const ldapUserLogin = async (identifiant, motDePasse) => {
    // Un bind simple avec un mot de passe vide est traité par l'annuaire comme une connexion anonyme RÉUSSIE :
    // il est refusé avant tout appel LDAP, sinon tout compte de l'annuaire serait accessible sans mot de passe.
    if (typeof motDePasse !== 'string' || motDePasse.length === 0) {
        logger.warn('Connexion LDAP refusée : mot de passe vide');
        return false;
    }
    if (!fonctionsLDAP.identifiantLdapValide(identifiant)) {
        logger.warn('Connexion LDAP refusée : identifiant invalide');
        return false;
    }

    let client;
    try {
        const LDAP_DOMAIN = process.env.LDAP_DOMAIN;
        const LDAP_BASEDN = process.env.LDAP_BASEDN;
        const LDAP_ISWINAD = process.env.LDAP_ISWINAD;

        let username;

        if(LDAP_ISWINAD == 1)
        { username = identifiant+"@"+LDAP_DOMAIN}
        else
        { username = "uid="+fonctionsLDAP.echapperValeurDN(identifiant)+",cn=users,"+LDAP_BASEDN }

        logger.debug("ldapUserLogin - LDAP_DOMAIN : "+LDAP_DOMAIN);
        logger.debug("ldapUserLogin - LDAP_BASEDN : "+LDAP_BASEDN);
        logger.debug("ldapUserLogin - LDAP_ISWINAD : "+LDAP_ISWINAD);
        logger.debug("ldapUserLogin - username : "+username);

        client = await fonctionsLDAP.createClient();
        const clientConnecte = await fonctionsLDAP.bindLdapClient(client, username, motDePasse);
        if(clientConnecte === false)
        {
            logger.debug('Retour de la connexion client en FALSE');
            return false;
        }
        else
        {
            logger.debug('Retour de la connexion client en TRUE');
            return true;
        }
    } catch (error) {
        logger.error(error)
        return false;
    } finally {
        // La connexion ne sert qu'à vérifier le mot de passe : elle est toujours fermée
        fonctionsLDAP.fermerClient(client);
    }
}

// Mot de passe local. Refus (et non erreur 500) pour une saisie vide ou un compte sans mot de passe local
const localUserLogin = async (motDePasse, selectedUser) => {
    if (typeof motDePasse !== 'string' || motDePasse.length === 0) {
        return false;
    }
    if (!selectedUser || typeof selectedUser.motDePasse !== 'string' || selectedUser.motDePasse.length === 0) {
        return false;
    }
    const mdpAvecSels = process.env.LOCAL_SELS_PRE + motDePasse + process.env.LOCAL_SELS_POST;
    return await brcypt.compare(mdpAvecSels, selectedUser.motDePasse);
}

// Hachage d'un mot de passe local (sels du .env)
const hacherMotDePasse = async (motDePasse) => {
    const mdpAvecSels = process.env.LOCAL_SELS_PRE + motDePasse + process.env.LOCAL_SELS_POST;
    return await brcypt.hash(mdpAvecSels, parseInt(process.env.BCRYPT_SALTROUND));
}

// Vérification reCAPTCHA : secret et réponse dans le corps (avant : dans l'URL, donc dans les journaux des proxys, et
// réponse du navigateur concaténée sans encodage)
const checkCaptcha = async (reCaptchaToken) => {
    if(typeof reCaptchaToken !== 'string')
    {
        return false;
    }
    const corps = new URLSearchParams({
        secret: process.env.RECAPTCHA_SECRET || '',
        response: reCaptchaToken,
    });
    const checkGoogle = await axios.post(process.env.RECAPTCHA_CHECKURL, corps.toString(), {
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        timeout: 10000,
    });

    if(checkGoogle.data.success != true)
    {
        return false;
    }
    return true;
}

module.exports = {
    ldapUserLogin,
    localUserLogin,
    hacherMotDePasse,
    checkCaptcha,
};