const logger = require('./winstonLogger');
const db = require('./db');
const jwt = require('jsonwebtoken');
const contexteRequete = require('./helpers/contexteRequete');

// Le jeton d'accès n'est accepté que si sa session (sid) existe encore : fermer une session, c'est supprimer sa ligne
// (helpers/sessions.js). Avant : liste noire des jetons révoqués, et jetons stockés en clair dans JWT_SESSIONS.
// En cas d'erreur de lecture, le jeton est refusé.
const sessionOuverte = async (idSession, idPersonne) => {
    if (!Number.isInteger(idSession)) {
        return false;
    }
    try {
        const results = await db.query(
            'SELECT 1 FROM JWT_SESSIONS WHERE idSession = :idSession AND idPersonne = :idPersonne;',
            {
                idSession: idSession,
                idPersonne: idPersonne,
            },
        );
        return results.length === 1;
    } catch (error) {
        logger.error(error);
    }
    return false;
};

// Contrôle commun aux requêtes HTTP et aux événements socket : contenu du jeton, ou { statut, message } en cas de refus
const controlerJeton = async (token, role) => {
    if (!token) {
        logger.http('Connexion sans token');
        return { statut: 401, message: 'We need a token, please send it next time !' };
    }

    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_TOKEN);
    } catch {
        logger.http('Connexion avec un mauvais token');
        return { statut: 401, message: 'You failed to authenticate with your rubish token' };
    }

    if (!(await sessionOuverte(decoded.sid, decoded.idPersonne))) {
        logger.http("Connexion avec le token d'une session fermée");
        return { statut: 401, message: 'You failed to authenticate with your token' };
    }

    contexteRequete.definirIdentite({
        idPersonne: decoded.idPersonne,
        identifiant: decoded.identifiant,
        tokenDelegationActive: decoded.tokenDelegationActive,
        tokenDelegationInitialIdPersonne: decoded.tokenDelegationInitialIdPersonne,
        tokenDelegationInitialIdentifiant: decoded.tokenDelegationInitialIdentifiant,
    });

    let acl = true;
    role.forEach((prerequis) => {
        acl = acl && decoded[prerequis];
    });
    if (!acl) {
        logger.info('Accès refusé par ACL');
        return { statut: 403, message: 'Accès refusé par le contrôle de profile' };
    }

    const maintenanceConfig = await db.query('SELECT maintenance FROM CONFIG;');
    if (maintenanceConfig[0].maintenance && !decoded['maintenance']) {
        logger.info('Accès refusé par le dispositif de maintenance');
        return { statut: 403, message: 'Accès refusé par le dispositif de maintenance' };
    }

    return { decoded };
};

const verifyJWTandProfile = (role) => {
    return async function (req, res, next) {
        try {
            const controle = await controlerJeton(req.headers['x-access-token'], role);
            if (controle.statut === 401) {
                return res.status(401).json({ auth: false, message: controle.message });
            }
            if (controle.statut === 403) {
                return res.status(403).send(controle.message);
            }

            const decoded = controle.decoded;
            logger.http(
                'Requete authentifiée ' +
                    req.originalUrl +
                    " de l'utilisateur " +
                    decoded.identifiant,
            );
            // Identité de l'appelant : toujours celle du jeton, jamais une valeur envoyée par le navigateur
            req.idPersonne = decoded.idPersonne;
            req.idSession = decoded.sid;
            req.verifyJWTandProfile = decoded;
            next();
        } catch (error) {
            logger.error(error);
            res.sendStatus(500);
        }
    };
};

const decryptAesToken = () => {
    return async function (req, res, next) {
        const token = req.body && req.body.aesToken ? req.body.aesToken : null;
        if (!token) {
            next();
        } else {
            jwt.verify(token, process.env.JWT_AESFOURNISSEURS_TOKEN, async (err, decoded) => {
                if (err) {
                    logger.http('Demande de decodage AES avec un mauvais token');
                    res.status(403);
                    res.json({
                        auth: false,
                        message: 'You failed to authenticate with your rubish token',
                    });
                } else {
                    logger.http('Demande de decodage AES réussi');
                    req.aesKey = decoded.aesKey;
                    next();
                }
            });
        }
    };
};

const decryptAMToken = () => {
    return async function (req, res, next) {
        const token = req.body.amToken;
        if (!token) {
            next();
        } else {
            jwt.verify(token, process.env.JWT_ACTIONSMASSIVES_TOKEN, async (err) => {
                if (err) {
                    logger.http('Demande de decodage ActionsMassives avec un mauvais token');
                    res.status(403);
                    res.json({
                        auth: false,
                        message: 'You failed to authenticate with your rubish token',
                    });
                } else {
                    logger.http('Demande de decodage ActionsMassives réussi');
                    next();
                }
            });
        }
    };
};

const decryptPublicToken = () => {
    return async function (req, res, next) {
        const token = req.body.publicToken;
        if (!token) {
            logger.http('Connexion sans token');
            res.status(401);
            res.json({ auth: false, message: 'We need a token, please send it next time !' });
        } else {
            jwt.verify(token, process.env.JWT_TENUESPUBLIC_TOKEN, async (err, decoded) => {
                if (err) {
                    logger.http('Demande de decodage tenues public avec un mauvais token');
                    res.status(403);
                    res.json({
                        auth: false,
                        message: 'You failed to authenticate with your rubish token',
                    });
                } else {
                    logger.http('Demande de decodage tenues public réussi');
                    req.decryptPublicToken = decoded;
                    next();
                }
            });
        }
    };
};

// Sessions expirées. Les sessions remplacées par un renouvellement sont gardées jusque-là : la réutilisation de leur
// jeton de renouvellement est ainsi détectée (et ferme toute la connexion) pendant toute sa durée de validité.
const cleanSessionTable = async () => {
    try {
        await db.query('DELETE FROM JWT_SESSIONS WHERE refreshValidity < CURRENT_TIMESTAMP');
    } catch (error) {
        logger.error(error);
    }
};

const verifyJWTforSocketIO = async (token, role) => {
    try {
        const controle = await controlerJeton(token, role);
        if (controle.decoded === undefined) {
            return false;
        }
        logger.http(
            "Requete authentifiée sur SOKETIO de l'utilisateur " + controle.decoded.identifiant,
        );
        return true;
    } catch (error) {
        logger.error(error);
        return false;
    }
};

module.exports = {
    verifyJWTandProfile,
    cleanSessionTable,
    decryptAesToken,
    decryptAMToken,
    decryptPublicToken,
    verifyJWTforSocketIO,
};
