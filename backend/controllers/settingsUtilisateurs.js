const db = require('../db');
const comptesUtilisateurs = require('../helpers/comptesUtilisateurs');
const tachesPlanifiees = require('../helpers/tachesPlanifiees');
const suppressionsAdministration = require('../helpers/suppressionsAdministration');
const mfa = require('../helpers/mfa');
const logger = require('../winstonLogger');
const fonctionsAuthentification = require('../helpers/fonctionsAuthentification');
const { genererMotDePasseProvisoire } = require('../helpers/motsDePasse');

// Champs jamais renvoyés au front : hachage du mot de passe et secret MFA
const retirerSecrets = (utilisateur) => {
    delete utilisateur.motDePasse;
    delete utilisateur.mfaSecret;
    return utilisateur;
};

exports.getAllUsers = async (req, res) => {
    try {
        let result = await db.query(`
            SELECT
                pr.*,
                v.*
            FROM
                PERSONNE_REFERENTE pr
                LEFT OUTER JOIN VIEW_HABILITATIONS v ON v.idPersonne = pr.idPersonne
            ORDER BY
                pr.identifiant
        `);
        for (const user of result) {
            let profils = await db.query(
                `
                SELECT
                    p.*,
                    p.idProfil as value,
                    p.libelleProfil as label
                FROM
                    PROFILS_PERSONNES pp    
                    LEFT OUTER JOIN PROFILS p ON pp.idProfil = p.idProfil
                WHERE
                    pp.idPersonne = :idPersonne
                ORDER BY
                    p.libelleProfil
            `,
                {
                    idPersonne: user.idPersonne,
                },
            );
            user.profils = profils;
            retirerSecrets(user);
        }
        res.send(result);
    } catch (error) {
        logger.error(error);
        res.sendStatus(500);
    }
};

exports.getOneUser = async (req, res) => {
    try {
        let result = await db.query(
            `
            SELECT
                v.*,
                pr.notif_lots_manquants,
                pr.notif_lots_peremptions,
                pr.notif_lots_inventaires,
                pr.notif_lots_conformites,
                pr.notif_reserves_manquants,
                pr.notif_reserves_peremptions,
                pr.notif_reserves_inventaires,
                pr.notif_vehicules_desinfections,
                pr.notif_vehicules_health,
                pr.notif_tenues_stock,
                pr.notif_tenues_retours,
                pr.notif_benevoles_lots,
                pr.notif_benevoles_vehicules,
                pr.notif_benevoles_vhf,
                pr.notif_benevoles_tenues,
                pr.notif_consommations_lots,
                pr.conf_indicateur1Accueil,
                pr.conf_indicateur2Accueil,
                pr.conf_indicateur3Accueil,
                pr.conf_indicateur4Accueil,
                pr.conf_indicateur5Accueil,
                pr.conf_indicateur6Accueil,
                pr.conf_indicateur9Accueil,
                pr.conf_indicateur10Accueil,
                pr.conf_indicateur11Accueil,
                pr.conf_indicateur12Accueil
            FROM
                VIEW_HABILITATIONS v
                LEFT OUTER JOIN PERSONNE_REFERENTE pr ON v.idPersonne = pr.idPersonne
            WHERE
                v.idPersonne = :idPersonne
        `,
            {
                idPersonne: req.body.idPersonne,
            },
        );

        for (const user of result) {
            let profils = await db.query(
                `
                SELECT
                    p.*,
                    p.idProfil as value,
                    p.libelleProfil as label
                FROM
                    PROFILS_PERSONNES pp    
                    LEFT OUTER JOIN PROFILS p ON pp.idProfil = p.idProfil
                WHERE
                    pp.idPersonne = :idPersonne
                ORDER BY
                    p.libelleProfil
            `,
                {
                    idPersonne: user.idPersonne,
                },
            );
            user.profils = profils;
        }

        // Le jeton d'une réinitialisation en cours n'est plus renvoyé (avant : il permettait de la valider à la place de
        // l'utilisateur, et le mot de passe devenait l'identifiant)
        for (const user of result) {
            retirerSecrets(user);
        }

        for (const user of result) {
            let abonnementsNotificationsJournalieres = await db.query(
                `
                SELECT
                    abo.idCondition as value,
                    cond.libelleCondition as label
                FROM
                    NOTIFICATIONS_ABONNEMENTS abo
                    LEFT OUTER JOIN NOTIFICATIONS_CONDITIONS cond ON abo.idCondition = cond.idCondition
                WHERE
                    idPersonne = :idPersonne
            `,
                {
                    idPersonne: user.idPersonne,
                },
            );
            user.abonnementsNotificationsJournalieres = abonnementsNotificationsJournalieres;
        }

        res.send(result);
    } catch (error) {
        logger.error(error);
        res.sendStatus(500);
    }
};

exports.getProfilsOneUser = async (req, res) => {
    try {
        const result = await db.query(
            `
            SELECT
                t.idProfil as value,
                t.nomProfil as label
            FROM
                PROFILS_PERSONNES p
                LEFT OUTER JOIN PROFILS t ON p.idProfil = t.idProfil
            WHERE
                idPersonne = :idPersonne
            ORDER BY
                nomProfil ASC
        `,
            {
                idPersonne: req.body.idPersonne,
            },
        );
        res.send(result);
    } catch (error) {
        logger.error(error);
        res.sendStatus(500);
    }
};

// Activation du MFA : pour soi uniquement (compte du jeton). Avant : idPersonne de la requête, sans contrôle
exports.getMfaUrl = async (req, res) => {
    try {
        const utilisateur = await db.query(
            'SELECT * FROM PERSONNE_REFERENTE WHERE idPersonne = :idPersonne;',
            {
                idPersonne: req.verifyJWTandProfile.idPersonne,
            },
        );

        if (utilisateur[0].mfaEnabled) {
            res.sendStatus(400);
        } else {
            const formattedKey = mfa.genererSecret();
            await db.query(
                'UPDATE PERSONNE_REFERENTE SET mfaSecret = :mfaSecret WHERE idPersonne = :idPersonne;',
                {
                    mfaSecret: formattedKey,
                    idPersonne: req.verifyJWTandProfile.idPersonne,
                },
            );

            const url = mfa.urlEnrolement(
                formattedKey,
                utilisateur[0].identifiant,
                process.env.APP_NAME,
            );

            return res.json({ url: url });
        }
    } catch (error) {
        logger.error(error);
        res.sendStatus(500);
    }
};

exports.enableMfa = async (req, res) => {
    try {
        const idPersonne = req.verifyJWTandProfile.idPersonne;
        const utilisateur = await db.query(
            'SELECT * FROM PERSONNE_REFERENTE WHERE idPersonne = :idPersonne;',
            {
                idPersonne: idPersonne,
            },
        );

        if (mfa.codeValide(utilisateur[0].mfaSecret, req.body.confirmation)) {
            await db.query(
                'UPDATE PERSONNE_REFERENTE SET mfaEnabled = true WHERE idPersonne = :idPersonne;',
                {
                    idPersonne: idPersonne,
                },
            );
            await comptesUtilisateurs.deconnecterUtilisateur(idPersonne);
            res.sendStatus(201);
        } else {
            res.sendStatus(400);
        }
    } catch (error) {
        logger.error(error);
        res.sendStatus(500);
    }
};

exports.disableMfa = async (req, res) => {
    try {
        await db.query(
            'UPDATE PERSONNE_REFERENTE SET mfaEnabled = false, mfaSecret = null WHERE idPersonne = :idPersonne;',
            {
                idPersonne: req.body.idPersonne,
            },
        );
        await comptesUtilisateurs.deconnecterUtilisateur(req.body.idPersonne);
        res.sendStatus(201);
    } catch (error) {
        logger.error(error);
        res.sendStatus(500);
    }
};

exports.updateMonCompte = async (req, res) => {
    try {
        await db.query(
            `
            UPDATE
                PERSONNE_REFERENTE
            SET
                nomPersonne = :nomPersonne,
                prenomPersonne = :prenomPersonne,
                mailPersonne = :mailPersonne,
                telPersonne = :telPersonne,
                fonction = :fonction,
                notif_lots_manquants = :notif_lots_manquants,
                notif_lots_peremptions = :notif_lots_peremptions,
                notif_lots_inventaires = :notif_lots_inventaires,
                notif_lots_conformites = :notif_lots_conformites,
                notif_reserves_manquants = :notif_reserves_manquants,
                notif_reserves_peremptions = :notif_reserves_peremptions,
                notif_reserves_inventaires = :notif_reserves_inventaires,
                notif_vehicules_desinfections = :notif_vehicules_desinfections,
                notif_vehicules_health = :notif_vehicules_health,
                notif_tenues_stock = :notif_tenues_stock,
                notif_tenues_retours = :notif_tenues_retours,
                notif_benevoles_lots = :notif_benevoles_lots,
                notif_benevoles_vehicules = :notif_benevoles_vehicules,
                notif_benevoles_vhf = :notif_benevoles_vhf,
                notif_benevoles_tenues = :notif_benevoles_tenues,
                notif_consommations_lots = :notif_consommations_lots,
                conf_indicateur1Accueil = :conf_indicateur1Accueil,
                conf_indicateur2Accueil = :conf_indicateur2Accueil,
                conf_indicateur3Accueil = :conf_indicateur3Accueil,
                conf_indicateur4Accueil = :conf_indicateur4Accueil,
                conf_indicateur5Accueil = :conf_indicateur5Accueil,
                conf_indicateur6Accueil = :conf_indicateur6Accueil,
                conf_indicateur9Accueil = :conf_indicateur9Accueil,
                conf_indicateur10Accueil = :conf_indicateur10Accueil,
                conf_indicateur11Accueil = :conf_indicateur11Accueil,
                conf_indicateur12Accueil = :conf_indicateur12Accueil
            WHERE
                idPersonne = :idPersonne
        ;`,
            {
                idPersonne: req.body.idPersonne,
                nomPersonne: req.body.data.nomPersonne || null,
                prenomPersonne: req.body.data.prenomPersonne || null,
                mailPersonne: req.body.data.mailPersonne || null,
                telPersonne: req.body.data.telPersonne || null,
                fonction: req.body.data.fonction || null,
                notif_lots_manquants: req.body.data.notif_lots_manquants ? true : false,
                notif_lots_peremptions: req.body.data.notif_lots_peremptions ? true : false,
                notif_lots_inventaires: req.body.data.notif_lots_inventaires ? true : false,
                notif_lots_conformites: req.body.data.notif_lots_conformites ? true : false,
                notif_reserves_manquants: req.body.data.notif_reserves_manquants ? true : false,
                notif_reserves_peremptions: req.body.data.notif_reserves_peremptions ? true : false,
                notif_reserves_inventaires: req.body.data.notif_reserves_inventaires ? true : false,
                notif_vehicules_desinfections: req.body.data.notif_vehicules_desinfections
                    ? true
                    : false,
                notif_vehicules_health: req.body.data.notif_vehicules_health ? true : false,
                notif_tenues_stock: req.body.data.notif_tenues_stock ? true : false,
                notif_tenues_retours: req.body.data.notif_tenues_retours ? true : false,
                notif_benevoles_lots: req.body.data.notif_benevoles_lots ? true : false,
                notif_benevoles_vehicules: req.body.data.notif_benevoles_vehicules ? true : false,
                notif_benevoles_vhf: req.body.data.notif_benevoles_vhf ? true : false,
                notif_benevoles_tenues: req.body.data.notif_benevoles_tenues ? true : false,
                notif_consommations_lots: req.body.data.notif_consommations_lots ? true : false,
                conf_indicateur1Accueil: req.body.data.conf_indicateur1Accueil ? true : false,
                conf_indicateur2Accueil: req.body.data.conf_indicateur2Accueil ? true : false,
                conf_indicateur3Accueil: req.body.data.conf_indicateur3Accueil ? true : false,
                conf_indicateur4Accueil: req.body.data.conf_indicateur4Accueil ? true : false,
                conf_indicateur5Accueil: req.body.data.conf_indicateur5Accueil ? true : false,
                conf_indicateur6Accueil: req.body.data.conf_indicateur6Accueil ? true : false,
                conf_indicateur9Accueil: req.body.data.conf_indicateur9Accueil ? true : false,
                conf_indicateur10Accueil: req.body.data.conf_indicateur10Accueil ? true : false,
                conf_indicateur11Accueil: req.body.data.conf_indicateur11Accueil ? true : false,
                conf_indicateur12Accueil: req.body.data.conf_indicateur12Accueil ? true : false,
            },
        );

        await db.query(
            `
            DELETE FROM
                NOTIFICATIONS_ABONNEMENTS
            WHERE
                idPersonne     = :idPersonne
        `,
            {
                idPersonne: req.body.idPersonne || null,
            },
        );

        for (const entry of req.body.data.abonnementsNotificationsJournalieres) {
            await db.query(
                `
                INSERT INTO
                    NOTIFICATIONS_ABONNEMENTS
                SET
                    idPersonne     = :idPersonne,
                    idCondition = :idCondition
            `,
                {
                    idPersonne: req.body.idPersonne || null,
                    idCondition: entry.value || null,
                },
            );
        }

        await tachesPlanifiees.notificationsMAJpersonne();
        await comptesUtilisateurs.majIndicateursPersonne(req.body.idPersonne, true);
        await comptesUtilisateurs.majNotificationsPersonne(req.body.idPersonne, true);

        res.sendStatus(201);
    } catch (error) {
        logger.error(error);
        res.sendStatus(500);
    }
};

exports.addUser = async (req, res) => {
    try {
        const utilisateur = await db.query(
            `
            INSERT INTO
                PERSONNE_REFERENTE
            SET
                identifiant                   = :identifiant,
                conf_indicateur1Accueil       = false,
                conf_indicateur2Accueil       = false,
                conf_indicateur3Accueil       = false,
                conf_indicateur4Accueil       = false,
                conf_indicateur5Accueil       = false,
                conf_indicateur6Accueil       = false,
                conf_indicateur9Accueil       = false,
                conf_indicateur10Accueil      = false,
                conf_indicateur11Accueil      = false,
                conf_indicateur12Accueil      = false,
                notif_lots_manquants          = false,
                notif_lots_peremptions        = false,
                notif_lots_inventaires        = false,
                notif_lots_conformites        = false,
                notif_reserves_manquants      = false,
                notif_reserves_peremptions    = false,
                notif_reserves_inventaires    = false,
                notif_vehicules_desinfections = false,
                notif_vehicules_health        = false,
                notif_tenues_stock            = false,
                notif_tenues_retours          = false,
                notif_benevoles_lots          = false,
                notif_benevoles_vehicules     = false,
                notif_benevoles_vhf           = false,
                notif_benevoles_tenues        = false,
                notif_consommations_lots      = false,
                notifications_abo_cejour      = false,
                cnil_anonyme                  = false,
                isActiveDirectory             = false,
                mfaEnabled                    = false
        ;`,
            {
                identifiant: req.body.identifiant || null,
            },
        );

        // Identifiant de la ligne insérée (et non le plus grand de la table : créations simultanées)
        const idPersonne = Number(utilisateur.insertId);

        // Mot de passe provisoire aléatoire (avant : l'identifiant), renvoyé une seule fois à l'administrateur et à
        // changer à la première connexion
        const motDePasseProvisoire = genererMotDePasseProvisoire();
        await db.query(
            'UPDATE PERSONNE_REFERENTE SET motDePasse = :motDePasse, motDePasseProvisoire = 1 WHERE idPersonne = :idPersonne;',
            {
                motDePasse: await fonctionsAuthentification.hacherMotDePasse(motDePasseProvisoire),
                idPersonne: idPersonne,
            },
        );

        res.status(201);
        res.json({ idPersonne: idPersonne, motDePasseProvisoire: motDePasseProvisoire });
    } catch (error) {
        logger.error(error);
        res.sendStatus(500);
    }
};

exports.unlinkAD = async (req, res) => {
    try {
        await db.query(
            'UPDATE PERSONNE_REFERENTE SET isActiveDirectory = false WHERE idPersonne = :idPersonne;',
            {
                idPersonne: req.body.idPersonne,
            },
        );
        await comptesUtilisateurs.deconnecterUtilisateur(req.body.idPersonne);
        res.sendStatus(201);
    } catch (error) {
        logger.error(error);
        res.sendStatus(500);
    }
};

exports.linkAD = async (req, res) => {
    try {
        await db.query(
            'UPDATE PERSONNE_REFERENTE SET isActiveDirectory = true WHERE idPersonne = :idPersonne;',
            {
                idPersonne: req.body.idPersonne,
            },
        );
        await comptesUtilisateurs.majLdapOneUser(req.body.idPersonne);
        await comptesUtilisateurs.deconnecterUtilisateur(req.body.idPersonne);
        res.sendStatus(201);
    } catch (error) {
        logger.error(error);
        res.sendStatus(500);
    }
};

exports.updateProfils = async (req, res) => {
    try {
        await db.query(
            `
            DELETE FROM PROFILS_PERSONNES WHERE idPersonne = :idPersonne;
        `,
            {
                idPersonne: req.body.idPersonne,
            },
        );
        for (const entry of req.body.profils) {
            await db.query(
                `
                INSERT INTO PROFILS_PERSONNES SET idPersonne = :idPersonne, idProfil = :idProfil;
            `,
                {
                    idPersonne: req.body.idPersonne,
                    idProfil: entry.value,
                },
            );
        }

        await comptesUtilisateurs.majIndicateursPersonne(req.body.idPersonne, true);
        await comptesUtilisateurs.majNotificationsPersonne(req.body.idPersonne, true);
        await comptesUtilisateurs.majValideursPersonne(true);

        await comptesUtilisateurs.deconnecterUtilisateur(req.body.idPersonne);

        res.sendStatus(201);
    } catch (error) {
        logger.error(error);
        res.sendStatus(500);
    }
};

exports.anonymiserUser = async (req, res) => {
    try {
        await comptesUtilisateurs.cnilAnonyme(req.body.idPersonne);
        res.sendStatus(201);
    } catch (error) {
        logger.error(error);
        res.sendStatus(500);
    }
};

exports.deleteUser = async (req, res) => {
    try {
        const deleteResult = await suppressionsAdministration.annuaireDelete(
            req.verifyJWTandProfile.idPersonne,
            req.body.idPersonne,
        );
        if (deleteResult) {
            res.sendStatus(201);
        } else {
            res.sendStatus(500);
        }
    } catch (error) {
        logger.error(error);
        res.sendStatus(500);
    }
};
