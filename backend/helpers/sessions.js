// Sessions utilisateur (jetons JWT d'accès et de renouvellement, table JWT_SESSIONS), repris de Neptune.
//
// - Les jetons ne sont PAS stockés : une fuite de la base ne donne aucun jeton utilisable.
//   - le jeton d'accès porte le numéro de sa session (sid) ; il n'est accepté que si la session existe encore
//     (jwt.js) : fermer une session, c'est supprimer sa ligne (plus de liste noire) ;
//   - le jeton de renouvellement est reconnu par son empreinte SHA-256 (colonne indexée).
// - Le jeton d'accès ne contient que l'identité (idPersonne, identifiant, isActiveDirectory), les droits (colonnes de
//   PROFILS) et la délégation. Avant : toute la ligne VIEW_HABILITATIONS (nom, mail, téléphone, notifications...).
//   Le profil complet est renvoyé à part, dans "habilitations". Le jeton de renouvellement ne contient que
//   idPersonne : les droits sont RELUS en base au renouvellement (avant : recopiés de l'ancien jeton pendant 90 jours).
// - Rotation : chaque renouvellement crée une nouvelle session et marque l'ancienne « remplacée ». Les sessions issues
//   d'une même connexion forment une famille (idSessionOrigine) : c'est elle qu'on ferme (déconnexion, révocation...).
//   - Pendant DELAI_GRACE_SECONDES, l'ancien jeton de renouvellement reste utilisable (plusieurs onglets qui
//     renouvellent en même temps) : il donne une nouvelle paire de jetons, dans une nouvelle session de la même famille.
//   - Au-delà, sa réutilisation signale un vol (le voleur ou l'utilisateur a renouvelé avant l'autre) : toute la
//     famille est fermée. Les sessions remplacées sont gardées jusqu'à l'expiration de leur jeton de renouvellement.
// - Délégation (connexion d'un administrateur au compte d'un autre) : la session garde l'administrateur (idDelegant).
//   Au renouvellement, il doit toujours avoir les droits de connexion et de délégation.

const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const dayjs = require('dayjs');
const db = require('../db');
const logger = require('../winstonLogger');
const contexteRequete = require('./contexteRequete');

const DELAI_GRACE_SECONDES = 30;
const FORMAT_SQL = 'YYYY-MM-DD HH:mm:ss';
const LONGUEUR_NAVIGATEUR = 255;

// Droits = colonnes booléennes de la table PROFILS (connexion_connexion, lots_lecture, maintenance, delegation...),
// lues une fois
let droitsConnus = null;
const listeDroits = async (connexion = db) => {
    if (droitsConnus === null) {
        const colonnes = await connexion.query(
            `SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'PROFILS' AND DATA_TYPE = 'tinyint'`,
        );
        droitsConnus = colonnes.map((colonne) => colonne.COLUMN_NAME);
    }
    return droitsConnus;
};

const infosDelegation = (delegant) =>
    delegant
        ? {
              tokenDelegationActive: true,
              tokenDelegationInitialIdPersonne: delegant.idPersonne,
              tokenDelegationInitialIdentifiant: delegant.identifiant,
          }
        : {};

const contenuJeton = async (ligne, delegant, connexion) => {
    const contenu = {
        idPersonne: ligne.idPersonne,
        identifiant: ligne.identifiant,
        isActiveDirectory: ligne.isActiveDirectory,
    };
    for (const droit of await listeDroits(connexion)) {
        if (droit in ligne) {
            contenu[droit] = ligne[droit];
        }
    }
    return { ...contenu, ...infosDelegation(delegant) };
};

// Profil complet renvoyé au front (affichage), sans secret
const habilitationsPubliques = (ligne, delegant) => {
    const { motDePasse, mfaSecret, ...reste } = ligne;
    return { ...reste, ...infosDelegation(delegant) };
};

// Empreinte stockée d'un jeton de renouvellement
const empreinte = (jeton) => crypto.createHash('sha256').update(jeton).digest('hex');

// Navigateur et adresse IP de la requête
const clientDeLaRequete = (req) => {
    const navigateur = String(req.get('user-agent') ?? '').substring(0, LONGUEUR_NAVIGATEUR);
    return {
        navigateur: navigateur === '' ? null : navigateur,
        adresseIp: contexteRequete.normaliserIp(req.ip),
    };
};

// Ligne de VIEW_HABILITATIONS d'un utilisateur autorisé à se connecter, ou null
const lireHabilitations = async (idPersonne, connexion = db) => {
    const lignes = await connexion.query(
        'SELECT * FROM VIEW_HABILITATIONS WHERE idPersonne = :idPersonne AND connexion_connexion = 1;',
        { idPersonne: idPersonne },
    );
    return lignes.length === 1 ? lignes[0] : null;
};

// Administrateur d'une délégation : toujours autorisé à se connecter et à déléguer, sinon null
const lireDelegant = async (idPersonne, connexion = db) => {
    const ligne = await lireHabilitations(idPersonne, connexion);
    return ligne !== null && ligne.delegation == 1 ? ligne : null;
};

// Crée une session et ses jetons. origine : session dont elle prend la suite (renouvellement), ou null (connexion)
const creerSession = async (connexion, ligne, client, delegant, origine = null) => {
    const dureeAcces = parseInt(process.env.JWT_EXPIRATION);
    const dureeRenouvellement = parseInt(process.env.JWT_REFRESH_EXPIRATION);
    const tokenValidUntil = dayjs().add(dureeAcces, 'seconds');
    const refreshValidUntil = dayjs().add(dureeRenouvellement, 'seconds');
    const refreshToken = jwt.sign({ idPersonne: ligne.idPersonne }, process.env.JWT_REFRESH, {
        expiresIn: dureeRenouvellement,
        jwtid: crypto.randomUUID(),
    });

    const resultat = await connexion.query(
        `INSERT INTO
            JWT_SESSIONS
        SET
            idPersonne = :idPersonne,
            idDelegant = :idDelegant,
            idSessionOrigine = :idSessionOrigine,
            createdDateTime = CURRENT_TIMESTAMP,
            dateConnexion = COALESCE(:dateConnexion, CURRENT_TIMESTAMP),
            empreinteRenouvellement = :empreinte,
            tokenValidity = :tokenValidity,
            refreshValidity = :refreshValidity,
            navigateur = :navigateur,
            adresseIp = :adresseIp`,
        {
            idPersonne: ligne.idPersonne,
            idDelegant: delegant ? delegant.idPersonne : null,
            idSessionOrigine: origine ? origine.idSessionOrigine : null,
            dateConnexion: origine ? origine.dateConnexion : null,
            empreinte: empreinte(refreshToken),
            tokenValidity: tokenValidUntil.format(FORMAT_SQL),
            refreshValidity: refreshValidUntil.format(FORMAT_SQL),
            navigateur: client.navigateur,
            adresseIp: client.adresseIp,
        },
    );
    const idSession = Number(resultat.insertId);
    if (origine === null) {
        await connexion.query(
            'UPDATE JWT_SESSIONS SET idSessionOrigine = idSession WHERE idSession = :idSession',
            { idSession: idSession },
        );
    }

    return {
        idSession,
        token: jwt.sign(
            { ...(await contenuJeton(ligne, delegant, connexion)), sid: idSession },
            process.env.JWT_TOKEN,
            {
                expiresIn: dureeAcces,
                jwtid: crypto.randomUUID(),
            },
        ),
        refreshToken,
        tokenValidUntil,
    };
};

// disclaimerAccept : valeurs historiques attendues par le front (la chaîne 'false' affiche les CGU)
const disclaimerDe = (ligne) => (ligne.disclaimerAccept == null ? 'false' : true);

const reponse = (jetons, ligne, delegant, disclaimerAccept) => ({
    auth: true,
    disclaimerAccept: disclaimerAccept,
    token: jetons.token,
    tokenValidUntil: jetons.tokenValidUntil,
    refreshToken: jetons.refreshToken,
    habilitations: habilitationsPubliques(ligne, delegant),
});

// Conflit entre transactions concurrentes, que MariaDB demande de relancer (« try restarting transaction ») :
// interblocage (1213, ER_LOCK_DEADLOCK) ou ligne modifiée depuis sa lecture (1020, isolation par instantané d'InnoDB).
// La transaction annulée est relancée (au plus 3 essais). Cas des
// renouvellements simultanés du même jeton : verrou de la session puis insertion de la nouvelle (avant : erreur 500,
// 17 renouvellements sur 120 au banc test-renouvellement-concurrence)
const ESSAIS_CONFLIT = 3;
const ERREURS_A_RELANCER = [1213, 1020];
const enTransaction = async (traitement) => {
    for (let essai = 1; ; essai++) {
        const connexion = await db.getConnection();
        try {
            await connexion.beginTransaction();
            const resultat = await traitement(connexion);
            await connexion.commit();
            return resultat;
        } catch (error) {
            await connexion.rollback();
            if (!ERREURS_A_RELANCER.includes(error?.errno) || essai >= ESSAIS_CONFLIT) {
                throw error;
            }
            logger.debug(
                'Conflit sur une transaction de session (' +
                    error.errno +
                    '), essai ' +
                    (essai + 1),
            );
        } finally {
            connexion.release();
        }
    }
};

// Connexion réussie (ou délégation) : ouvre une session pour la ligne VIEW_HABILITATIONS donnée.
// options.delegant : { idPersonne, identifiant } de l'administrateur qui se connecte au compte ;
// options.disclaimerAccept : valeur imposée (nouvel utilisateur, délégation)
const ouvrirSession = async (ligne, client, options = {}) => {
    const delegant = options.delegant || null;
    const jetons = await enTransaction((connexion) =>
        creerSession(connexion, ligne, client, delegant),
    );
    return reponse(
        jetons,
        ligne,
        delegant,
        options.disclaimerAccept !== undefined ? options.disclaimerAccept : disclaimerDe(ligne),
    );
};

// Ferme la connexion d'une session : elle et toutes les sessions de sa famille (renouvellements)
const revoquerSession = async (session, connexion = db) => {
    await connexion.query(
        'DELETE FROM JWT_SESSIONS WHERE idSession = :idSession OR idSessionOrigine = :idSessionOrigine',
        { idSession: session.idSession, idSessionOrigine: session.idSessionOrigine },
    );
};

// Ferme toutes les sessions d'un utilisateur, et les délégations qu'il a ouvertes sur d'autres comptes
const revoquerSessionsUtilisateur = async (idPersonne, connexion = db) => {
    await connexion.query(
        'DELETE FROM JWT_SESSIONS WHERE idPersonne = :idPersonne OR idDelegant = :idPersonne',
        {
            idPersonne: idPersonne,
        },
    );
};

// Ferme toutes les sessions
const revoquerToutesLesSessions = async (connexion = db) => {
    await connexion.query('DELETE FROM JWT_SESSIONS');
};

// Renouvellement : réponse à renvoyer, ou null (401)
const renouvelerSession = async (refreshToken, client) => {
    try {
        jwt.verify(refreshToken, process.env.JWT_REFRESH);
    } catch {
        logger.http('Renouvellement avec un jeton invalide ou expiré');
        return null;
    }

    return enTransaction(async (connexion) => {
        // Verrou sur la session (index unique) : deux renouvellements simultanés du même jeton passent l'un après l'autre
        const sessions = await connexion.query(
            `SELECT
                *,
                (dateRemplacement >= DATE_SUB(CURRENT_TIMESTAMP, INTERVAL ${DELAI_GRACE_SECONDES} SECOND)) AS dansLeDelaiDeGrace
            FROM
                JWT_SESSIONS
            WHERE
                empreinteRenouvellement = :empreinte
            FOR UPDATE`,
            { empreinte: empreinte(refreshToken) },
        );
        if (sessions.length === 0) {
            logger.http('Renouvellement refusé : session fermée');
            return null;
        }
        const session = sessions[0];
        const dejaRemplacee = session.idSessionSuivante !== null;

        if (dejaRemplacee && !session.dansLeDelaiDeGrace) {
            await revoquerSession(session, connexion);
            logger.warn(
                'Renouvellement refusé : jeton de renouvellement déjà utilisé (session ' +
                    session.idSession +
                    '), connexion ' +
                    session.idSessionOrigine +
                    ' fermée',
                { idPersonne: session.idPersonne },
            );
            return null;
        }

        // Droits relus : utilisateur supprimé ou sans droit de connexion → connexion fermée
        const ligne = await lireHabilitations(session.idPersonne, connexion);
        if (ligne === null) {
            await revoquerSession(session, connexion);
            logger.warn(
                'Renouvellement refusé : utilisateur sans droit de connexion, connexion fermée',
                { idPersonne: session.idPersonne },
            );
            return null;
        }

        // Délégation : l'administrateur doit toujours pouvoir se connecter et déléguer
        let delegant = null;
        if (session.idDelegant !== null) {
            delegant = await lireDelegant(session.idDelegant, connexion);
            if (delegant === null) {
                await revoquerSession(session, connexion);
                logger.warn(
                    "Renouvellement refusé : délégation par un utilisateur qui n'en a plus le droit, connexion fermée",
                    { idPersonne: session.idPersonne },
                );
                return null;
            }
        }

        const jetons = await creerSession(connexion, ligne, client, delegant, session);
        if (!dejaRemplacee) {
            await connexion.query(
                'UPDATE JWT_SESSIONS SET idSessionSuivante = :idNouvelle, dateRemplacement = CURRENT_TIMESTAMP WHERE idSession = :idSession',
                { idNouvelle: jetons.idSession, idSession: session.idSession },
            );
        }
        return reponse(jetons, ligne, delegant, delegant ? true : disclaimerDe(ligne));
    });
};

module.exports = {
    DELAI_GRACE_SECONDES,
    habilitationsPubliques,
    clientDeLaRequete,
    lireHabilitations,
    lireDelegant,
    ouvrirSession,
    renouvelerSession,
    revoquerSession,
    revoquerSessionsUtilisateur,
    revoquerToutesLesSessions,
};
