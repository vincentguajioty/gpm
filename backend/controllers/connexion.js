const db = require('../db');
const crypto = require('crypto');
const authenticator = require('authenticator');
const jwt = require('jsonwebtoken');
const jwtFunctions = require('../jwt');
const logger = require('../winstonLogger');
const moment = require('moment');
const fonctionsMetiers = require('../helpers/fonctionsMetiers');
const fonctionsLDAP = require('../helpers/fonctionsLDAP');
const fonctionsAuthentification = require('../helpers/fonctionsAuthentification');
const fonctionsMail = require('../helpers/fonctionsMail');
const { erreurMotDePasse, genererMotDePasseProvisoire } = require('../helpers/motsDePasse');

const jwtExpirySeconds = parseInt(process.env.JWT_EXPIRATION);
const jwtRefreshExpirySeconds = parseInt(process.env.JWT_REFRESH_EXPIRATION);

const ECHEC_IDENTIFIANTS = {auth: false, message:"Mauvaise combinaison user/pwd"};

// Jetons d'accès et de renouvellement d'une session. « jwtid » aléatoire : deux sessions ouvertes dans la même seconde
// ont des jetons différents (avant : jetons identiques, la révocation de l'une révoquait l'autre)
const signerJetons = (contenu) => {
    const tokenValidUntil = moment(new Date()).add(jwtExpirySeconds, 'seconds');
    const token = jwt.sign(contenu, process.env.JWT_TOKEN, {
        expiresIn: jwtExpirySeconds,
        jwtid: crypto.randomUUID(),
    });
    const refreshTokenValidUntil = moment(new Date()).add(jwtRefreshExpirySeconds, 'seconds');
    const refreshToken = jwt.sign(contenu, process.env.JWT_REFRESH, {
        expiresIn: jwtRefreshExpirySeconds,
        jwtid: crypto.randomUUID(),
    });
    return {token, tokenValidUntil, refreshToken, refreshTokenValidUntil};
}
exports.signerJetons = signerJetons;

const enregistrerSession = async (idPersonne, jetons) => {
    await db.query(`
        INSERT INTO
            JWT_SESSIONS
        SET
            idPersonne = :idPersonne,
            createdDateTime = CURRENT_TIMESTAMP,
            jwtToken = :jwtToken,
            jwtRefreshToken = :jwtRefreshToken,
            tokenValidity = :tokenValidity,
            refreshValidity = :refreshValidity
    `,
    {
        idPersonne: idPersonne,
        jwtToken: jetons.token,
        jwtRefreshToken: jetons.refreshToken,
        tokenValidity: moment(jetons.tokenValidUntil).format('YYYY-MM-DD HH:mm:ss'),
        refreshValidity: moment(jetons.refreshTokenValidUntil).format('YYYY-MM-DD HH:mm:ss'),
    });
}
exports.enregistrerSession = enregistrerSession;

// Ouvre la session d'un utilisateur dont l'authentification est terminée, s'il a le droit de connexion
const ouvrirSession = async (req, res, identifiant, idPersonne, nouvelUtilisateur = false) => {
    const results = await db.query(
        'SELECT * FROM VIEW_HABILITATIONS WHERE idPersonne = :idPersonne AND connexion_connexion = 1;',
        {
            idPersonne : idPersonne,
        }
    );
    if(results.length != 1)
    {
        logger.warn('Connexion de l\'utilisateur rejetée car droits insuffisants', {idPersonne: idPersonne});
        return res.json({auth: false, message:"Droits insuffisants"});
    }

    const selectedUser = results[0];
    delete selectedUser.motDePasse;
    delete selectedUser.mfaSecret;

    const disclaimerAccept = nouvelUtilisateur ? false : (selectedUser.disclaimerAccept == null ? 'false' : true);

    const jetons = signerJetons(selectedUser);
    req.session.utilisateur = selectedUser;
    logger.info('Connexion en succès de ' + identifiant, {idPersonne: selectedUser.idPersonne});
    await enregistrerSession(selectedUser.idPersonne, jetons);
    await fonctionsMetiers.updateLastConnexion(selectedUser.idPersonne);
    return res.json({
        auth: true,
        disclaimerAccept: disclaimerAccept,
        token: jetons.token,
        tokenValidUntil: jetons.tokenValidUntil,
        refreshToken: jetons.refreshToken,
        habilitations: selectedUser,
    });
}

// Mise à jour des profils depuis l'annuaire ; un échec n'empêche pas la connexion (profils déjà enregistrés conservés)
const synchroniserProfilsLdap = async (idPersonne, identifiant) => {
    try {
        const ok = await fonctionsLDAP.updateProfilsFromAd(idPersonne);
        if (!ok) {
            logger.error("Mise à jour des profils depuis l'annuaire impossible pour " + identifiant);
        }
    } catch (error) {
        logger.error("Mise à jour des profils depuis l'annuaire impossible pour " + identifiant);
        logger.error(error);
    }
}

exports.login = async (req, res)=>{
    try {
        const identifiant = req.body.identifiant;
        const motDePasse = req.body.motDePasse;
        const reCaptchaToken = req.body.reCaptchaToken;

        if(typeof identifiant !== 'string' || identifiant.length == 0 || typeof motDePasse !== 'string' || motDePasse.length == 0)
        {
            return res.json(ECHEC_IDENTIFIANTS);
        }

        //ETAPE 1 - On vérifie le recaptcha
        logger.debug("ETAPE 1 - On vérifie le recaptcha");
        if(process.env.RECAPTCHA_ENABLED == "1")
        {
            if(!reCaptchaToken)
            {
                logger.warn('Erreur de recaptcha: token manquant');
                return res.json({auth: false, message:"reCaptcha manquant"});
            }
            
            let googleCheckResult = await fonctionsAuthentification.checkCaptcha(reCaptchaToken);

            if(googleCheckResult === true)
            {
                logger.info('Recaptcha validé');
            }
            else
            {
                logger.warn('Erreur de recaptcha: token invalide');
                return res.json({auth: false, message:"reCaptcha invalide"});
            }
        }

        //ETAPE 2 - On vérifie si l'utilisateur est déjà existant
        logger.debug("ETAPE 2 - On vérifie si l'utilisateur est déjà existant");
        let results = await db.query(
            'SELECT * FROM PERSONNE_REFERENTE WHERE identifiant = :identifiant;',
            {
                identifiant : identifiant,
            }
        );

        if(results.length > 1)
        {
            logger.error('Plusieurs utilisateurs avec le même identifiant - Blocage de la connexion');
            return res.json({auth: false, message:"Erreur de données côté serveur"});
        }

        if(results.length == 1)
        {
            const selectedUser = results[0];
            const viaAnnuaire = selectedUser.isActiveDirectory && process.env.LDAP_ENABLED == "1";

            //ETAPE 3 - Mot de passe
            const passwordCheckIsOk = viaAnnuaire
                ? await fonctionsAuthentification.ldapUserLogin(identifiant, motDePasse)
                : await fonctionsAuthentification.localUserLogin(motDePasse, selectedUser);
            if(passwordCheckIsOk !== true)
            {
                logger.warn('Connexion de l\'utilisateur rejetée car erreur de mot de passe');
                return res.json(ECHEC_IDENTIFIANTS);
            }

            //ETAPE 4 - MFA : demandé seulement une fois le mot de passe validé (avant : la route publique mfaNeeded
            //indiquait à tout le monde quels comptes existaient et avaient le MFA)
            if(selectedUser.mfaEnabled)
            {
                if(req.body.mfa === undefined || req.body.mfa === null || req.body.mfa === '')
                {
                    return res.json({auth: false, mfaRequis: true, message:"Code MFA demandé"});
                }
                const mfaCheck = typeof req.body.mfa === 'string' ? authenticator.verifyToken(selectedUser.mfaSecret, req.body.mfa) : null;
                if(mfaCheck == null)
                {
                    logger.warn('Erreur de MFA', {idPersonne: selectedUser.idPersonne});
                    return res.json({auth: false, mfaRequis: true, message:"MFA invalide"});
                }
            }

            //ETAPE 5 - Mot de passe provisoire (création ou réinitialisation par un administrateur) ou égal à
            //l'identifiant (anciens comptes) : la session n'est ouverte qu'avec un nouveau mot de passe, envoyé avec le
            //provisoire dans « nouveauMotDePasse ». Avant : seul le front demandait le changement, après avoir reçu les jetons.
            if(!viaAnnuaire && (selectedUser.motDePasseProvisoire || motDePasse === identifiant))
            {
                const nouveau = req.body.nouveauMotDePasse;
                if(nouveau === undefined || nouveau === null || nouveau === '')
                {
                    logger.info('Connexion de ' + identifiant + ' : changement du mot de passe provisoire demandé');
                    return res.json({auth: false, changementMotDePasse: true, message: 'Mot de passe provisoire : choisissez votre mot de passe'});
                }
                const erreur = erreurMotDePasse(nouveau, {identifiant: identifiant, ancien: motDePasse});
                if(erreur !== null)
                {
                    return res.json({auth: false, changementMotDePasse: true, message: erreur});
                }
                await db.query(
                    'UPDATE PERSONNE_REFERENTE SET motDePasse = :hash, motDePasseProvisoire = 0 WHERE idPersonne = :idPersonne;',
                    {
                        hash: await fonctionsAuthentification.hacherMotDePasse(nouveau),
                        idPersonne: selectedUser.idPersonne,
                    }
                );
                logger.info('Mot de passe provisoire remplacé par ' + identifiant, {idPersonne: selectedUser.idPersonne});
            }

            //ETAPE 6 - Utilisateur de l'annuaire : mise à jour de ses groupes
            if(viaAnnuaire)
            {
                await synchroniserProfilsLdap(selectedUser.idPersonne, identifiant);
            }

            return await ouvrirSession(req, res, identifiant, selectedUser.idPersonne);
        }

        //L'utilisateur est inconnu, on regarde si une création AD est possible
        logger.info('Pas de user trouvé pour ' + identifiant)
        if(process.env.LDAP_ENABLED == "1" && process.env.LDAP_AUTOCREATE == "1")
        {
            const passwordCheckIsOk = await fonctionsAuthentification.ldapUserLogin(identifiant, motDePasse);
            if(passwordCheckIsOk !== true)
            {
                logger.debug('Refus d\'autocréation depuis l\'AD pour '+identifiant);
                return res.json(ECHEC_IDENTIFIANTS);
            }

            const createUser = await db.query(`
                INSERT INTO
                    PERSONNE_REFERENTE
                SET
                    identifiant       = :identifiant,
                    mfaEnabled        = 0,
                    isActiveDirectory = true
                `,
                {
                    identifiant : identifiant,
                }
            );
            // Identifiant de la ligne insérée (et non le plus grand de la table : deux créations simultanées)
            const idPersonne = Number(createUser.insertId);
            logger.debug("Nouvel ID utilisateur créé: "+idPersonne);

            await synchroniserProfilsLdap(idPersonne, identifiant);

            return await ouvrirSession(req, res, identifiant, idPersonne, true);
        }

        logger.debug('Autocréation depuis l\'AD désactivé');
        return res.json(ECHEC_IDENTIFIANTS);
    } catch (error) {
        logger.error(error);
        res.sendStatus(500);
    }
}

// Demande publique de réinitialisation (« mot de passe oublié »). Réponse identique dans tous les cas (avant : les
// réponses userInconnu / userAD / resetSansMail / doublon permettaient d'énumérer les comptes). Un lien n'est envoyé
// que si l'identifiant et l'adresse correspondent à un compte local ; le mot de passe reste valable tant que le lien
// n'est pas utilisé.
exports.pwdReinitRequest = async (req, res)=>{
    try {
        await db.query(
            'DELETE FROM RESETPASSWORD WHERE dateValidite < CURRENT_TIMESTAMP OR dateValidite Is Null;'
        );

        const identifiant = req.body.identifiant;
        const mailPersonne = req.body.mailPersonne;
        if(typeof identifiant !== 'string' || typeof mailPersonne !== 'string' || identifiant == '' || mailPersonne == '')
        {
            return res.json({handleResult: 'mailEnvoye'});
        }

        const getUser = await db.query(
            'SELECT idPersonne, isActiveDirectory, mailPersonne FROM PERSONNE_REFERENTE WHERE identifiant = :identifiant;',
            {
                identifiant : identifiant,
            }
        );
        if(getUser.length != 1 || getUser[0].isActiveDirectory == true || !getUser[0].mailPersonne || getUser[0].mailPersonne.toLowerCase() != mailPersonne.toLowerCase())
        {
            logger.info('Demande de réinitialisation sans suite (compte inconnu, de l\'annuaire ou adresse différente)');
            return res.json({handleResult: 'mailEnvoye'});
        }

        const alreadyExistingRequests = await db.query(
            'SELECT COUNT(*) as nb FROM RESETPASSWORD WHERE idPersonne = :idPersonne AND dateValidite >= CURRENT_TIMESTAMP ;',
            {
                idPersonne : getUser[0].idPersonne,
            }
        );
        if(alreadyExistingRequests[0].nb != 0)
        {
            logger.info('Demande de réinitialisation sans suite (demande déjà en cours)', {idPersonne: getUser[0].idPersonne});
            return res.json({handleResult: 'mailEnvoye'});
        }

        // Jeton aléatoire à usage unique (avant : jwt.sign(idPersonne), toujours le même pour un compte et recalculable
        // avec le secret JWT)
        const token = crypto.randomBytes(32).toString('hex');
        const generateToken = await db.query(
            `INSERT INTO
                RESETPASSWORD
            SET
                idPersonne = :idPersonne,
                tokenReset = :tokenReset,
                dateDemande = CURRENT_TIMESTAMP,
                dateValidite = DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 30 MINUTE)
            ;`,
            {
                idPersonne : getUser[0].idPersonne,
                tokenReset : token,
            }
        );

        await fonctionsMail.registerToMailQueue({
            typeMail: 'autoResetPwd',
            idPersonne: getUser[0].idPersonne,
            idObject: Number(generateToken.insertId),
        });

        return res.json({handleResult: 'mailEnvoye'});
    } catch (error) {
        logger.error(error);
        res.sendStatus(500);
    }
}

// Fin de la réinitialisation par le lien reçu par mail : l'utilisateur choisit son nouveau mot de passe. Le lien est
// consommé une seule fois (avant : le mot de passe devenait l'identifiant)
exports.pwdReinitValidate = async (req, res, next)=>{
    try {
        const tokenReset = req.body.token;
        if(typeof tokenReset !== 'string' || tokenReset.length == 0)
        {
            return res.json({handleResult: 'echec'});
        }

        const resetRequest = await db.query(`
            SELECT * FROM RESETPASSWORD WHERE tokenReset = :tokenReset AND dateValidite >= CURRENT_TIMESTAMP;
        `,
        {
            tokenReset : tokenReset,
        });
        if(resetRequest.length != 1)
        {
            return res.json({handleResult: 'echec'});
        }

        // Lien valide, pas encore de mot de passe : le front affiche le formulaire
        const nouveau = req.body.nouveauMotDePasse;
        if(nouveau === undefined || nouveau === null || nouveau === '')
        {
            return res.json({handleResult: 'formulaire'});
        }

        const user = await db.query(`
            SELECT * FROM PERSONNE_REFERENTE WHERE idPersonne = :idPersonne;
        `,
        {
            idPersonne : resetRequest[0].idPersonne,
        });
        if(user.length != 1 || user[0].isActiveDirectory == true)
        {
            return res.json({handleResult: 'echec'});
        }

        const erreur = erreurMotDePasse(nouveau, {identifiant: user[0].identifiant});
        if(erreur !== null)
        {
            return res.json({handleResult: 'formulaire', message: erreur});
        }

        // Consommation atomique du lien : deux envois simultanés ne peuvent pas l'utiliser tous les deux
        const consommation = await db.query(`
            DELETE FROM RESETPASSWORD WHERE idReset = :idReset;
        `,
        {
            idReset : resetRequest[0].idReset,
        });
        if(consommation.affectedRows != 1)
        {
            return res.json({handleResult: 'echec'});
        }

        await db.query(
            'UPDATE PERSONNE_REFERENTE SET motDePasse = :motDePasse, motDePasseProvisoire = 0 WHERE idPersonne = :idPersonne;',
        {
            motDePasse : await fonctionsAuthentification.hacherMotDePasse(nouveau),
            idPersonne : resetRequest[0].idPersonne,
        });
        await fonctionsMetiers.deconnecterUtilisateur(resetRequest[0].idPersonne);
        logger.info('Mot de passe réinitialisé par lien', {idPersonne: resetRequest[0].idPersonne});

        await fonctionsMail.registerToMailQueue({
            typeMail: 'resetPassword',
            idPersonne: resetRequest[0].idPersonne,
        });

        return res.json({handleResult: 'reussite'});
    } catch (error) {
        logger.error(error);
        res.sendStatus(500);
    }
}

// Réinitialisation par un administrateur (droit annuaire_mdp) : mot de passe provisoire aléatoire, renvoyé une seule
// fois à l'administrateur, à changer à la première connexion ; sessions de l'utilisateur fermées
exports.pwdReinitAdmin = async (req, res)=>{
    try {
        const getUser = await db.query(
            'SELECT idPersonne, isActiveDirectory FROM PERSONNE_REFERENTE WHERE idPersonne = :idPersonne;',
            {
                idPersonne : req.body.idPersonne,
            }
        );
        if(getUser.length != 1)
        {
            return res.sendStatus(404);
        }
        if(getUser[0].isActiveDirectory == true)
        {
            return res.json({handleResult: 'userAD'});
        }

        const motDePasseProvisoire = genererMotDePasseProvisoire();
        await db.query(
            'UPDATE PERSONNE_REFERENTE SET motDePasse = :motDePasse, motDePasseProvisoire = 1 WHERE idPersonne = :idPersonne;',
        {
            motDePasse : await fonctionsAuthentification.hacherMotDePasse(motDePasseProvisoire),
            idPersonne : getUser[0].idPersonne,
        });
        await db.query('DELETE FROM RESETPASSWORD WHERE idPersonne = :idPersonne;', {idPersonne : getUser[0].idPersonne});
        await fonctionsMetiers.deconnecterUtilisateur(getUser[0].idPersonne);
        logger.info('Mot de passe réinitialisé par un administrateur', {idPersonne: getUser[0].idPersonne, par: req.verifyJWTandProfile.idPersonne});

        return res.json({handleResult: 'reussite', motDePasseProvisoire: motDePasseProvisoire});
    } catch (error) {
        logger.error(error);
        res.sendStatus(500);
    }
}

exports.refreshToken = async (req, res)=>{
    try {
        const token = req.body.refreshToken;
        const expiredToken = req.body.expiredToken;
        if(!token){
            logger.http('Connexion sans token');
            res.status(401);
            res.json({auth: false, message: "We need a token, please send it next time !"});
        }
        else
        {
            const tokenBlackListeCheck = await jwtFunctions.tokenNotInBlacklist(token);

            if(tokenBlackListeCheck)
            {
                jwt.verify(token, process.env.JWT_REFRESH, async (err, decoded) => {
                    if(err){
                        logger.http('Connexion avec un mauvais token');
                        res.status(401);
                        res.json({auth: false, message: "You failed to authenticate with your rubish token"});
                    }
                    else
                    {
                        const tokenInDb = await db.query(`
                            SELECT
                                *
                            FROM
                                JWT_SESSIONS
                            WHERE
                                jwtRefreshToken = :jwtRefreshToken
                        `,
                        {
                            jwtRefreshToken: token,
                        });

                        if(tokenInDb.length > 0)
                        {
                            let personne = await db.query(`
                                SELECT
                                    *
                                FROM
                                    VIEW_HABILITATIONS
                                WHERE
                                    idPersonne = :idPersonne
                            `,
                            {
                                idPersonne: tokenInDb[0].idPersonne,
                            });
                            let disclaimerAccept = personne[0].disclaimerAccept == null ? 'false' : true;
                            
                            const oldTokenContent = jwt.decode(token);
                            delete oldTokenContent.iat;
                            delete oldTokenContent.exp;
                            delete oldTokenContent.jti;

                            const jetons = signerJetons(oldTokenContent);
                            const tokenValidUntil = jetons.tokenValidUntil;
                            const newToken = jetons.token;
                            const refreshTokenValidUntil = jetons.refreshTokenValidUntil;
                            const refreshToken = jetons.refreshToken;
                            req.session.utilisateur = oldTokenContent;
                            const sessionInDB = await db.query(`
                                INSERT INTO
                                    JWT_SESSIONS
                                SET
                                    idPersonne = :idPersonne,
                                    createdDateTime = CURRENT_TIMESTAMP,
                                    jwtToken = :jwtToken,
                                    jwtRefreshToken = :jwtRefreshToken,
                                    tokenValidity = :tokenValidity,
                                    refreshValidity = :refreshValidity
                            `,
                            {
                                idPersonne: tokenInDb[0].idPersonne,
                                jwtToken: newToken,
                                jwtRefreshToken: refreshToken,
                                tokenValidity: moment(tokenValidUntil).format('YYYY-MM-DD HH:mm:ss'),
                                refreshValidity: moment(refreshTokenValidUntil).format('YYYY-MM-DD HH:mm:ss'),
                            });
                            await fonctionsMetiers.updateLastConnexion(tokenInDb[0].idPersonne);
                            res.json({auth: true, disclaimerAccept: disclaimerAccept, token: newToken, tokenValidUntil: tokenValidUntil, refreshToken: refreshToken, habilitations: oldTokenContent});
                        }
                        else
                        {
                            logger.http('Demande de renouvellement de token rejetée car le refreshToken n\'est pas trouvé en DB');
                            res.status(401);
                            res.json({auth: false, message: "Your token is unknown"});
                        }
                    }
                });
            }
            else
            {
                logger.http('Connexion avec un ancien refreshtoken déjà révoqué');
                res.status(401);
                res.json({auth: false, message: "You failed to authenticate with your token"});
            }
        }
    } catch (error) {
        logger.error(error);
        res.sendStatus(500);
    }
}

exports.checkLogin = (req, res) => {
    res.json({auth: true, message: "Token well validated"});
}

// Changement de son propre mot de passe : le compte est celui du jeton (avant : idPersonne lu dans la requête, donc
// le mot de passe de n'importe qui pouvait être changé)
exports.updatePassword = async (req, res) => {
    try {
        const idPersonne = req.verifyJWTandProfile.idPersonne;
        const oldPwd = req.body.oldPwd;
        const newPwd = req.body.newPwd;

        const results = await db.query(
            'SELECT * FROM PERSONNE_REFERENTE WHERE idPersonne = :idPersonne;',
        {
            idPersonne : idPersonne,
        });
        if(results.length != 1 || results[0].isActiveDirectory == true)
        {
            logger.warn('Erreur de modification de pwd pour ' + idPersonne, {idPersonne: idPersonne});
            return res.sendStatus(401);
        }

        const ancienOk = await fonctionsAuthentification.localUserLogin(oldPwd, results[0]);
        if(ancienOk !== true)
        {
            logger.warn('Erreur de validation de l\'ancien pwd pour ' + idPersonne, {idPersonne: idPersonne});
            return res.status(400).json({message: 'Ancien mot de passe incorrect'});
        }

        const erreur = erreurMotDePasse(newPwd, {identifiant: results[0].identifiant, ancien: oldPwd});
        if(erreur !== null)
        {
            return res.status(400).json({message: erreur});
        }

        await db.query(
            'UPDATE PERSONNE_REFERENTE SET motDePasse = :hash, motDePasseProvisoire = 0 WHERE idPersonne = :idPersonne;',
        {
            hash : await fonctionsAuthentification.hacherMotDePasse(newPwd),
            idPersonne : idPersonne,
        });

        logger.info('Modification du mot de passe avec succès pour ' + idPersonne, {idPersonne: idPersonne});
        await fonctionsMetiers.deconnecterUtilisateur(idPersonne);
        res.sendStatus(201);
    } catch (error) {
        logger.error(error);
        res.sendStatus(500);
    }
}

exports.alive = (req, res) => {
    res.json({message: "Backend serveur is alive"});
}

exports.getConfig = async (req, res) => {
    try {
        let result = await db.query(
            `SELECT
                urlsite,
                maintenance,
                resetPassword,
                alertes_benevoles_lots,
                alertes_benevoles_vehicules,
                alertes_benevoles_vhf,
                tenues_benevoles_suivi,
                consommation_benevoles,
                consommation_benevoles_auto,
                mailserver,
                mailcnil
            FROM
                CONFIG
        `);
        
        result[0].appname = process.env.APP_NAME

        res.send(result[0]);
    } catch (error) {
        logger.error(error);
        res.sendStatus(500);
    }
}

exports.getCGU = async (req, res) => {
    try {
        const result = await db.query(
            `SELECT
                cnilDisclaimer
            FROM
                CONFIG
        `);
        res.send(result);
    } catch (error) {
        logger.error(error);
        res.sendStatus(500);
    }
}

exports.acceptCGU = async (req, res) => {
    try {
        let results = await db.query(
            `UPDATE
                PERSONNE_REFERENTE
            SET
                disclaimerAccept = CURRENT_TIMESTAMP
            WHERE
                idPersonne = :idPersonne
            ;`,
        {
            idPersonne : req.verifyJWTandProfile.idPersonne
        });
        await fonctionsMetiers.deconnecterUtilisateur(req.verifyJWTandProfile.idPersonne);
        res.sendStatus(201);
    } catch (error) {
        logger.error(error);
        res.sendStatus(500);
    }
}

// Sessions de l'appelant uniquement, sans les jetons (avant : sessions de l'idPersonne de la requête, jetons d'accès
// et de renouvellement compris : tout utilisateur connecté pouvait prendre la session d'un administrateur)
exports.getCurrentSessionsOneUser = async (req, res) => {
    try {
        const result = await db.query(
            `SELECT
                idSession,
                idPersonne,
                createdDateTime,
                tokenValidity,
                refreshValidity,
                jwtToken = :jetonCourant as sessionCourante
            FROM
                JWT_SESSIONS
            WHERE
                idPersonne = :idPersonne
            ORDER BY
                createdDateTime DESC
        `,{
            idPersonne : req.verifyJWTandProfile.idPersonne,
            jetonCourant : req.headers["x-access-token"],
        });
        res.send(result);
    } catch (error) {
        logger.error(error);
        res.sendStatus(500);
    }
}

exports.dropSession = async (req, res) => {
    try {
        logger.info('Déconnexion');
        const deleteQuery = await db.query(
            'DELETE FROM JWT_SESSIONS WHERE jwtToken = :jwtToken',
        {
            jwtToken : req.body.jwtToken || null,
        });

        res.sendStatus(200);

    } catch (error) {
        logger.error(error);
        res.sendStatus(500);
    }
}

// Révocation d'une session de l'appelant uniquement (avant : n'importe quelle session, par son numéro)
exports.blackListSession = async (req, res) => {
    try {
        const sessionToBlacklist = await db.query(
            'SELECT * FROM JWT_SESSIONS WHERE idSession = :idSession AND idPersonne = :idPersonne',
        {
            idSession : req.body.idSession,
            idPersonne : req.verifyJWTandProfile.idPersonne,
        });
        if(sessionToBlacklist.length != 1)
        {
            return res.sendStatus(404);
        }

        await db.query(
            `INSERT INTO JWT_SESSIONS_BLACKLIST SET 
                blockedDateTime = CURRENT_TIMESTAMP,
                jwtToken = :token
            ;`,
        {
            token        : sessionToBlacklist[0].jwtToken,
        });

        await db.query(
            `INSERT INTO JWT_SESSIONS_BLACKLIST SET 
                blockedDateTime = CURRENT_TIMESTAMP,
                jwtToken = :refreshtoken
            ;`,
        {
            refreshtoken : sessionToBlacklist[0].jwtRefreshToken,
        });

        await db.query(
            'DELETE FROM JWT_SESSIONS WHERE idSession = :idSession',
        {
            idSession : sessionToBlacklist[0].idSession,
        });

        res.sendStatus(201);

    } catch (error) {
        logger.error(error);
        res.sendStatus(500);
    }
}

exports.delegate = async (req, res, next)=>{
    try {
        let targetUser = await db.query(
            'SELECT * FROM VIEW_HABILITATIONS WHERE idPersonne = :idPersonne AND connexion_connexion = 1;',
            {
                idPersonne : req.body.idPersonne,
            }
        );

        if(targetUser.length == 1)
        {
            //L'utilisateur a bien ses droits, on le connecte
            logger.debug("DELEGATION - L'utilisateur a bien ses droits, on le connecte");
            selectedUser = targetUser[0];
            delete selectedUser.motDePasse;
            delete selectedUser.mfaSecret;
            selectedUser.tokenDelegationActive = true;
            selectedUser.tokenDelegationInitialIdPersonne = req.verifyJWTandProfile.idPersonne;
            selectedUser.tokenDelegationInitialIdentifiant = req.verifyJWTandProfile.identifiant;

            const jetons = signerJetons(selectedUser);
            const tokenValidUntil = jetons.tokenValidUntil;
            const token = jetons.token;
            const refreshTokenValidUntil = jetons.refreshTokenValidUntil;
            const refreshToken = jetons.refreshToken;
            req.session.utilisateur = selectedUser;
            logger.info('DELEGATION - Connexion en succès de '+req.verifyJWTandProfile.identifiant+' au compte de ' + selectedUser.identifiant, {idPersonne: selectedUser.idPersonne, identifiant: selectedUser.identifiant});
            const sessionInDB = await db.query(`
                INSERT INTO
                    JWT_SESSIONS
                SET
                    idPersonne = :idPersonne,
                    createdDateTime = CURRENT_TIMESTAMP,
                    jwtToken = :jwtToken,
                    jwtRefreshToken = :jwtRefreshToken,
                    tokenValidity = :tokenValidity,
                    refreshValidity = :refreshValidity
            `,
            {
                idPersonne: selectedUser.idPersonne,
                jwtToken: token,
                jwtRefreshToken: refreshToken,
                tokenValidity: moment(tokenValidUntil).format('YYYY-MM-DD HH:mm:ss'),
                refreshValidity: moment(refreshTokenValidUntil).format('YYYY-MM-DD HH:mm:ss'),
            });
            await fonctionsMetiers.updateLastConnexion(selectedUser.idPersonne);
            res.json({auth: true, disclaimerAccept: true, token: token, tokenValidUntil: tokenValidUntil, refreshToken: refreshToken, habilitations: selectedUser});
        }
        else
        {
            //L'utilisateur existe mais n'a pas de droits
            logger.debug("DELEGATION - L'utilisateur existe mais n'a pas de droits");
            logger.warn('DELEGATION - Connexion de l\'utilisateur rejetée car droits insuffisants', {idPersonne: selectedUser.idPersonne});
            return res.json({auth: false, message:"Droits insuffisants"});
        }
    } catch (error) {
        logger.error(error);
        res.sendStatus(500);
    }
}

exports.contactDeveloppeur = async (req, res, next)=>{
    try {
        let otherContent = req.body.messageFromFront;

        otherContent.LDAP_ENABLED = process.env.LDAP_ENABLED;
        otherContent.LOCK_DB_UPGRADE = process.env.LOCK_DB_UPGRADE;
        otherContent.LDAP_ENABLED = process.env.LDAP_ENABLED;
        otherContent.LOCK_ALL_MAIL = process.env.LOCK_ALL_MAIL;
        otherContent.DKIM_ENABLED = process.env.DKIM_ENABLED;
        otherContent.MAX_RETRY = process.env.MAX_RETRY;
        otherContent.CORS_ORIGINS = process.env.CORS_ORIGINS;
        otherContent.CRON_MAIL_QUEUE = process.env.CRON_MAIL_QUEUE;
        otherContent.CRON_DAILY = process.env.CRON_DAILY;
        otherContent.CRON_CONSOMMATIONS_AUTO = process.env.CRON_CONSOMMATIONS_AUTO;
        otherContent.RECAPTCHA_ENABLED = process.env.RECAPTCHA_ENABLED;
        otherContent.LOG_LEVEL = process.env.LOG_LEVEL;

        await fonctionsMail.registerToMailQueue({
            typeMail: 'contactDev',
            otherMail: 'contact@guajioty.fr',
            otherSubject: 'Contact Developpeur de GPM',
            otherContent: JSON.stringify(otherContent),
        });

        res.sendStatus(201);
    } catch (error) {
        logger.error(error);
        res.sendStatus(500);
    }
}

exports.getIndividualHomePageDetails = async (req, res, next)=>{
    try {
        let personne = await db.query(`
            SELECT
                conf_indicateur1Accueil,
                conf_indicateur2Accueil,
                conf_indicateur3Accueil,
                conf_indicateur4Accueil,
                conf_indicateur5Accueil,
                conf_indicateur6Accueil,
                conf_indicateur9Accueil,
                conf_indicateur10Accueil,
                conf_indicateur11Accueil,
                conf_indicateur12Accueil
            FROM
                PERSONNE_REFERENTE
            WHERE
                idPersonne = :idPersonne;
        `,{
            idPersonne : req.verifyJWTandProfile.idPersonne,
        });
        personne = personne[0];

        let lotsEnCharge = await db.query(`
            SELECT COUNT(idLot) as nb FROM LOTS_LOTS WHERE idPersonne = :idPersonne;
        `,{
            idPersonne : req.verifyJWTandProfile.idPersonne,
        });
        lotsEnCharge = lotsEnCharge[0].nb > 0 ? true : false;

        let vehiculesEnCharge = await db.query(`
            SELECT COUNT(idVehicule) as nb FROM VEHICULES WHERE idResponsable = :idPersonne;
        `,{
            idPersonne : req.verifyJWTandProfile.idPersonne,
        });
        vehiculesEnCharge = vehiculesEnCharge[0].nb > 0 ? true : false;

        let alertesLots = await db.query(`
            SELECT COUNT(idAlerte) as nb FROM LOTS_ALERTES WHERE
                (idLotsAlertesEtat = 1)
                OR (idTraitant = :idPersonne AND idLotsAlertesEtat = 2)
                OR (idTraitant = :idPersonne AND idLotsAlertesEtat = 3)
            ;
        `,{
            idPersonne : req.verifyJWTandProfile.idPersonne,
        });
        alertesLots = alertesLots[0].nb > 0 ? true : false;

        let alertesVehicules = await db.query(`
            SELECT COUNT(idAlerte) as nb FROM VEHICULES_ALERTES WHERE
                (idVehiculesAlertesEtat = 1)
                OR (idTraitant = :idPersonne AND idVehiculesAlertesEtat = 2)
                OR (idTraitant = :idPersonne AND idVehiculesAlertesEtat = 3)
            ;
        `,{
            idPersonne : req.verifyJWTandProfile.idPersonne,
        });
        alertesVehicules = alertesVehicules[0].nb > 0 ? true : false;

        let alertesVHF = await db.query(`
            SELECT COUNT(idAlerte) as nb FROM VHF_ALERTES WHERE
                (idVHFAlertesEtat = 1)
                OR (idTraitant = :idPersonne AND idVHFAlertesEtat = 2)
                OR (idTraitant = :idPersonne AND idVHFAlertesEtat = 3)
            ;
        `,{
            idPersonne : req.verifyJWTandProfile.idPersonne,
        });
        alertesVHF = alertesVHF[0].nb > 0 ? true : false;

        let allCmdPending = await db.query(`
            SELECT
                c.*,
                cdc.libelleCentreDecout
            FROM
                COMMANDES c
                LEFT OUTER JOIN CENTRE_COUTS cdc ON c.idCentreDeCout = cdc.idCentreDeCout
            WHERE
                c.idEtat = 2
            ORDER BY
                dateDemandeValidation DESC
        ;`);

        let commandesAValider = false;
        for(const cmd of allCmdPending)
        {
            let valideursCmd = await fonctionsMetiers.getValideurs(cmd.idCommande);
            for(const valideur of valideursCmd)
            {
                if(valideur.idPersonne == req.verifyJWTandProfile.idPersonne){
                    commandesAValider = true;
                }
            }
        }

        let maToDo = await db.query(`
            SELECT COUNT(tdl.idTache) as nb FROM TODOLIST tdl LEFT OUTER JOIN TODOLIST_PERSONNES p ON tdl.idTache = p.idTache WHERE
                tdl.dateCloture IS NULL
                AND
                p.idExecutant = :idPersonne
            ;
        `,{
            idPersonne : req.verifyJWTandProfile.idPersonne,
        });
        maToDo = maToDo[0].nb > 0 ? true : false;

        res.send({
            lotsEnCharge: lotsEnCharge && req.verifyJWTandProfile.lots_lecture == true,
            vehiculesEnCharge: vehiculesEnCharge && req.verifyJWTandProfile.vehicules_lecture == true,
            alertesLots: alertesLots && req.verifyJWTandProfile.alertesBenevolesLots_lecture == true,
            alertesVehicules: alertesVehicules && req.verifyJWTandProfile.alertesBenevolesVehicules_lecture == true,
            alertesVHF: alertesVHF && req.verifyJWTandProfile.alertesBenevolesVHF_lecture == true,
            calendrier: true,
            checkListParc:
                personne.conf_indicateur1Accueil == true
                || personne.conf_indicateur2Accueil == true
                || personne.conf_indicateur3Accueil == true
                || personne.conf_indicateur4Accueil == true
                || personne.conf_indicateur5Accueil == true
                || personne.conf_indicateur6Accueil == true
                || personne.conf_indicateur9Accueil == true
                || personne.conf_indicateur10Accueil == true
                || personne.conf_indicateur11Accueil == true
                || personne.conf_indicateur12Accueil == true,
            commandesAValider: commandesAValider && (req.verifyJWTandProfile.cout_etreEnCharge == true ||req.verifyJWTandProfile.commande_valider_delegate == true),
            maToDo: maToDo,
        })
    } catch (error) {
        logger.error(error);
        res.sendStatus(500);
    }
}

exports.getHomeCheckList = async (req, res, next)=>{
    try {
        let personne = await db.query(`
            SELECT
                conf_indicateur1Accueil,
                conf_indicateur2Accueil,
                conf_indicateur3Accueil,
                conf_indicateur4Accueil,
                conf_indicateur5Accueil,
                conf_indicateur6Accueil,
                conf_indicateur9Accueil,
                conf_indicateur10Accueil,
                conf_indicateur11Accueil,
                conf_indicateur12Accueil
            FROM
                PERSONNE_REFERENTE
            WHERE
                idPersonne = :idPersonne;
        `,{
            idPersonne : req.verifyJWTandProfile.idPersonne,
        });
        personne = personne[0];

        let result = [];

        if(personne.conf_indicateur1Accueil)
        {
            let getAlertesData = await db.query(`
                SELECT
                    l.libelleLot,
                    c.libelleMateriel
                FROM
                    MATERIEL_ELEMENT m
                    LEFT OUTER JOIN MATERIEL_EMPLACEMENT e ON m.idEmplacement=e.idEmplacement
                    LEFT OUTER JOIN MATERIEL_SAC s ON e.idSac = s.idSac
                    LEFT OUTER JOIN LOTS_LOTS l ON s.idLot = l.idLot
                    LEFT OUTER JOIN VIEW_MATERIEL_CATALOGUE_OPE c ON m.idMaterielCatalogue = c.idMaterielCatalogue
                    LEFT OUTER JOIN NOTIFICATIONS_ENABLED notif ON l.idNotificationEnabled = notif.idNotificationEnabled
                WHERE
                    (peremptionNotification < CURRENT_DATE OR peremptionNotification = CURRENT_DATE)
                    AND
                    notifiationEnabled = true
                ORDER BY
                    l.libelleLot,
                    c.libelleMateriel
            `);

            result.push({
                label: "Matériels périmés (lots)",
                config: "conf_indicateur1Accueil",
                profilNeeded: "lots_lecture",
                alertes: getAlertesData,
                nbAlertes: getAlertesData.length,
            });
        }

        if(personne.conf_indicateur2Accueil)
        {
            let getAlertesData = await db.query(`
                SELECT
                    l.libelleLot,
                    c.libelleMateriel
                FROM
                    MATERIEL_ELEMENT m
                    LEFT OUTER JOIN MATERIEL_EMPLACEMENT e ON m.idEmplacement=e.idEmplacement
                    LEFT OUTER JOIN MATERIEL_SAC s ON e.idSac = s.idSac
                    LEFT OUTER JOIN LOTS_LOTS l ON s.idLot = l.idLot
                    LEFT OUTER JOIN VIEW_MATERIEL_CATALOGUE_OPE c ON m.idMaterielCatalogue = c.idMaterielCatalogue
                    LEFT OUTER JOIN NOTIFICATIONS_ENABLED notif ON l.idNotificationEnabled = notif.idNotificationEnabled
                WHERE
                    (quantite < quantiteAlerte OR quantite = quantiteAlerte)
                    AND
                    notifiationEnabled = true
                ORDER BY
                    l.libelleLot,
                    c.libelleMateriel
            `);

            result.push({
                label: "Matériels manquants (lots)",
                config: "conf_indicateur2Accueil",
                profilNeeded: "lots_lecture",
                alertes: getAlertesData,
                nbAlertes: getAlertesData.length,
            });
        }

        if(personne.conf_indicateur3Accueil)
        {
            let getAlertesData = await db.query(`
                SELECT
                    libelleLot
                FROM
                    LOTS_LOTS l
                    LEFT OUTER JOIN NOTIFICATIONS_ENABLED notif ON l.idNotificationEnabled = notif.idNotificationEnabled
                WHERE
                    notifiationEnabled = true
                    AND
                    (frequenceInventaire IS NOT NULL)
                    AND
                    (
                        (DATE_ADD(dateDernierInventaire, INTERVAL frequenceInventaire DAY) < CURRENT_DATE)
                        OR
                        (DATE_ADD(dateDernierInventaire, INTERVAL frequenceInventaire DAY) = CURRENT_DATE)
                    )
                ORDER BY
                    libelleLot
            `);

            result.push({
                label: "Lots en attente d'inventaire",
                config: "conf_indicateur3Accueil",
                profilNeeded: "lots_lecture",
                alertes: getAlertesData,
                nbAlertes: getAlertesData.length,
            });
        }

        if(personne.conf_indicateur4Accueil)
        {
            let getAlertesData = await db.query(`
                SELECT
                    l.libelleLot
                FROM
                    LOTS_LOTS l
                    LEFT OUTER JOIN NOTIFICATIONS_ENABLED notif ON l.idNotificationEnabled = notif.idNotificationEnabled
                WHERE
                    alerteConfRef = 1
                    AND
                    notifiationEnabled = true
                ORDER BY
                    l.libelleLot
            `);

            result.push({
                label: "Lots non conformes",
                config: "conf_indicateur4Accueil",
                profilNeeded: "lots_lecture",
                alertes: getAlertesData,
                nbAlertes: getAlertesData.length,
            });
        }

        if(personne.conf_indicateur5Accueil)
        {
            let getAlertesData = await db.query(`
                SELECT
                    c.libelleConteneur,
                    r.libelleMateriel
                FROM
                    RESERVES_MATERIEL m
                    LEFT OUTER JOIN RESERVES_CONTENEUR c ON m.idConteneur=c.idConteneur
                    LEFT OUTER JOIN VIEW_MATERIEL_CATALOGUE_OPE r ON m.idMaterielCatalogue = r.idMaterielCatalogue
                WHERE
                    peremptionNotificationReserve < CURRENT_DATE
                    OR
                    peremptionNotificationReserve = CURRENT_DATE
                ORDER BY
                    c.libelleConteneur,
                    r.libelleMateriel
            `);

            result.push({
                label: "Matériels périmés (réserve)",
                config: "conf_indicateur5Accueil",
                profilNeeded: "reserve_lecture",
                alertes: getAlertesData,
                nbAlertes: getAlertesData.length,
            });
        }

        if(personne.conf_indicateur6Accueil)
        {
            let getAlertesData = await db.query(`
                SELECT
                    c.libelleConteneur,
                    r.libelleMateriel
                FROM
                    RESERVES_MATERIEL m
                    LEFT OUTER JOIN RESERVES_CONTENEUR c ON m.idConteneur=c.idConteneur
                    LEFT OUTER JOIN VIEW_MATERIEL_CATALOGUE_OPE r ON m.idMaterielCatalogue = r.idMaterielCatalogue
                WHERE
                    quantiteReserve < quantiteAlerteReserve
                    OR
                    quantiteReserve = quantiteAlerteReserve
                ORDER BY
                    c.libelleConteneur,
                    r.libelleMateriel
            `);

            result.push({
                label: "Matériels manquants (réserve)",
                config: "conf_indicateur6Accueil",
                profilNeeded: "reserve_lecture",
                alertes: getAlertesData,
                nbAlertes: getAlertesData.length,
            });
        }

        if(personne.conf_indicateur9Accueil)
        {
            let getAlertesData = await db.query(`
                SELECT
                    CONCAT_WS(' > ', libelleMateriel, taille)
                FROM
                    TENUES_CATALOGUE c
                    LEFT OUTER JOIN MATERIEL_CATALOGUE cat ON c.idMaterielCatalogue = cat.idMaterielCatalogue
                WHERE
                    stockCatalogueTenue < stockAlerteCatalogueTenue
                    OR
                    stockCatalogueTenue = stockAlerteCatalogueTenue
                ORDER BY
                    libelleMateriel
            `);

            result.push({
                label: "Stock des tenues",
                config: "conf_indicateur9Accueil",
                profilNeeded: "tenues_lecture",
                alertes: getAlertesData,
                nbAlertes: getAlertesData.length,
            });
        }

        if(personne.conf_indicateur10Accueil)
        {
            let getAlertesData = await db.query(`
                SELECT
                    nomPrenomExterne,
                    libelleMateriel
                FROM
                    VIEW_TENUES_AFFECTATION
                WHERE
                    dateRetour < CURRENT_DATE
                    OR
                    dateRetour = CURRENT_DATE
                ORDER BY
                    nomPrenomExterne,
                    libelleMateriel
            `);

            result.push({
                label: "Non retour de tenues",
                config: "conf_indicateur10Accueil",
                profilNeeded: "tenues_lecture",
                alertes: getAlertesData,
                nbAlertes: getAlertesData.length,
            });
        }

        if(personne.conf_indicateur11Accueil)
        {
            let getAlertesData = await db.query(`
                SELECT
                    v.libelleVehicule
                FROM
                    VEHICULES v
                    LEFT OUTER JOIN NOTIFICATIONS_ENABLED notif ON v.idNotificationEnabled = notif.idNotificationEnabled
                WHERE
                    notifiationEnabled = true
                    AND 
                    alerteDesinfection = 1
                ORDER BY
                    v.libelleVehicule
            `);

            result.push({
                label: "Désinfections des véhicules",
                config: "conf_indicateur11Accueil",
                profilNeeded: "desinfections_lecture",
                alertes: getAlertesData,
                nbAlertes: getAlertesData.length,
            });
        }

        if(personne.conf_indicateur12Accueil)
        {
            let getAlertesData = await db.query(`
                SELECT
                    v.libelleVehicule
                FROM
                    VEHICULES v
                    LEFT OUTER JOIN NOTIFICATIONS_ENABLED notif ON v.idNotificationEnabled = notif.idNotificationEnabled
                WHERE
                    notifiationEnabled = true
                    AND 
                    alerteMaintenance = 1
                ORDER BY
                    v.libelleVehicule
            `);

            result.push({
                label: "Maintenance régulière des véhicules",
                config: "conf_indicateur12Accueil",
                profilNeeded: "vehiculeHealth_lecture",
                alertes: getAlertesData,
                nbAlertes: getAlertesData.length,
            });
        }

        res.send(result)
    } catch (error) {
        logger.error(error);
        res.sendStatus(500);
    }
}