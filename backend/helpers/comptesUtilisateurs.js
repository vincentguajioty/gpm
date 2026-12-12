// Comptes utilisateurs : profils de l'annuaire, déconnexions, dernière connexion, réinitialisation du mot de passe,
// droits dérivés des profils (indicateurs, notifications, valideurs), anonymisation CNIL, personnes externes
const db = require('../db');
const logger = require('../winstonLogger');
const sessions = require('./sessions');
const fonctionsLDAP = require('./fonctionsLDAP');

// Profils d'un utilisateur de l'annuaire relus (rattachement à l'annuaire, linkAD). Annuaire illisible : profils
// inchangés, cause au journal
const majLdapOneUser = async (idPersonne) => {
    try {
        if (process.env.LDAP_ENABLED != '1') {
            return;
        }
        const oneUser = await db.query(
            'SELECT isActiveDirectory FROM PERSONNE_REFERENTE WHERE idPersonne = :idPersonne;',
            {
                idPersonne: idPersonne,
            },
        );
        if (oneUser.length === 1 && oneUser[0].isActiveDirectory) {
            await fonctionsLDAP.updateProfilsFromAd(idPersonne);
        }
    } catch (error) {
        logger.error(error);
    }
};

// Ferme toutes les sessions d'un utilisateur (et les délégations qu'il a ouvertes) : ses jetons sont refusés dès la
// requête suivante (helpers/sessions.js ; avant : jetons recopiés dans la liste noire)
const deconnecterUtilisateur = async (idPersonne) => {
    try {
        await sessions.revoquerSessionsUtilisateur(idPersonne);
    } catch (error) {
        logger.error(error);
    }
};

const deconnecterProfil = async (idProfil) => {
    try {
        const getAllUsers = await db.query(
            `
            SELECT DISTINCT
                idPersonne
            FROM
                PROFILS_PERSONNES
            WHERE
                idProfil = :idProfil
        `,
            {
                idProfil: idProfil,
            },
        );

        for (const user of getAllUsers) {
            let idPersonne = user.idPersonne;
            await deconnecterUtilisateur(idPersonne);
        }
    } catch (error) {
        logger.error(error);
    }
};

const deconnecterToutLeMonde = async () => {
    try {
        await sessions.revoquerToutesLesSessions();
    } catch (error) {
        logger.error(error);
    }
};

const updateLastConnexion = async (idPersonne) => {
    try {
        await db.query(
            `
            UPDATE
                PERSONNE_REFERENTE
            SET
                derniereConnexion = CURRENT_TIMESTAMP
            WHERE
                idPersonne = :idPersonne
        `,
            {
                idPersonne: idPersonne,
            },
        );
    } catch (error) {
        logger.error(error);
    }
};

const checkPwdReinitEnable = () => {
    return async function (req, res, next) {
        const result = await db.query(
            `SELECT
                resetPassword
            FROM
                CONFIG
        `,
        );
        if (result[0].resetPassword == true) {
            next();
        } else {
            res.status(401);
            res.json({ auth: false, message: 'La fonction est désactivée' });
        }
    };
};

const clearPwdReinitTable = async () => {
    try {
        await db.query(`
            TRUNCATE TABLE RESETPASSWORD;
        `);
    } catch (error) {
        logger.error(error);
    }
};

const cnilAnonyme = async (idPersonne) => {
    try {
        let personne = await db.query(
            `
            SELECT
                *
            FROM
                PERSONNE_REFERENTE
            WHERE
                idPersonne = :idPersonne
        `,
            {
                idPersonne: idPersonne,
            },
        );
        personne = personne[0];

        await db.query(
            `
            UPDATE
                PERSONNE_REFERENTE
            SET
                isActiveDirectory = false
            WHERE
                idPersonne = :idPersonne
        `,
            {
                idPersonne: idPersonne,
            },
        );

        await db.query(
            `
            DELETE FROM PROFILS_PERSONNES WHERE idPersonne = :idPersonne
        `,
            {
                idPersonne: idPersonne,
            },
        );

        await db.query(
            `
            UPDATE
                COMMANDES_TIMELINE
            SET
                detailsEvtCommande = REPLACE(detailsEvtCommande, :identifiant, :anonyme)
        `,
            {
                identifiant: personne.identifiant,
                anonyme: 'ANONYME ' + personne.idPersonne,
            },
        );

        await db.query(
            `
            UPDATE
                PERSONNE_REFERENTE
            SET
                identifiant = CONCAT("ANONYME ", idPersonne),
                nomPersonne = "ANONYME",
                prenomPersonne = "ANONYME",
                mailPersonne = Null,
                telPersonne = Null,
                cnil_anonyme = true
            WHERE
                idPersonne = :idPersonne
        `,
            {
                idPersonne: idPersonne,
            },
        );

        await majIndicateursPersonne(idPersonne, true);
        await majNotificationsPersonne(idPersonne, true);
        await majValideursPersonne(true);
    } catch (error) {
        logger.error(error);
    }
};

const cnilAnonymeCron = async () => {
    try {
        let users = await db.query(`
            SELECT
                vue.*
            FROM
                (SELECT
                    p.idPersonne,
                    p.identifiant,
                    p.derniereConnexion,
                    COUNT(pp.idProfil) as nbProfil
                FROM
                    PERSONNE_REFERENTE p
                    LEFT OUTER JOIN PROFILS_PERSONNES pp ON p.idPersonne = pp.idPersonne
                WHERE
                    p.cnil_anonyme = false
                GROUP BY
                    p.idPersonne
                ) vue
            WHERE
                vue.nbProfil = 0
                AND
                DATE_ADD(vue.derniereConnexion, INTERVAL 3 YEAR) <= NOW()
        `);
        for (const user of users) {
            logger.info(
                "CRON - Anonymisation de l'utilisateur " +
                    user.idPersonne +
                    ' - ' +
                    user.identifiant,
            );
            await cnilAnonyme(user.idPersonne);
        }
    } catch (error) {
        logger.error(error);
    }
};

const majIndicateursPersonne = async (idPersonne, enableLog) => {
    try {
        let personne = await db.query(
            `
            SELECT * FROM PERSONNE_REFERENTE p JOIN VIEW_HABILITATIONS h ON p.idPersonne = h.idPersonne WHERE p.idPersonne = :idPersonne;
        `,
            {
                idPersonne: idPersonne,
            },
        );
        personne = personne[0];

        const conf_indicateur1Accueil =
            (personne.lots_lecture || personne.sac_lecture || personne.materiel_lecture) &&
            personne.conf_indicateur1Accueil;
        const conf_indicateur2Accueil =
            (personne.lots_lecture || personne.sac_lecture || personne.materiel_lecture) &&
            personne.conf_indicateur2Accueil;
        const conf_indicateur3Accueil =
            (personne.lots_lecture || personne.sac_lecture || personne.materiel_lecture) &&
            personne.conf_indicateur3Accueil;
        const conf_indicateur4Accueil =
            (personne.lots_lecture || personne.sac_lecture || personne.materiel_lecture) &&
            personne.conf_indicateur4Accueil;
        const conf_indicateur5Accueil =
            personne.reserve_lecture && personne.conf_indicateur5Accueil;
        const conf_indicateur6Accueil =
            personne.reserve_lecture && personne.conf_indicateur6Accueil;
        const conf_indicateur9Accueil =
            (personne.tenues_lecture || personne.tenuesCatalogue_lecture) &&
            personne.conf_indicateur9Accueil;
        const conf_indicateur10Accueil =
            (personne.tenues_lecture || personne.tenuesCatalogue_lecture) &&
            personne.conf_indicateur10Accueil;
        const conf_indicateur11Accueil =
            personne.desinfections_lecture && personne.conf_indicateur11Accueil;
        const conf_indicateur12Accueil =
            personne.vehiculeHealth_lecture && personne.conf_indicateur12Accueil;

        await db.query(
            `
            UPDATE
                PERSONNE_REFERENTE
            SET
                conf_indicateur1Accueil  = :conf_indicateur1Accueil,
                conf_indicateur2Accueil  = :conf_indicateur2Accueil,
                conf_indicateur3Accueil  = :conf_indicateur3Accueil,
                conf_indicateur4Accueil  = :conf_indicateur4Accueil,
                conf_indicateur5Accueil  = :conf_indicateur5Accueil,
                conf_indicateur6Accueil  = :conf_indicateur6Accueil,
                conf_indicateur9Accueil  = :conf_indicateur9Accueil,
                conf_indicateur10Accueil = :conf_indicateur10Accueil,
                conf_indicateur11Accueil = :conf_indicateur11Accueil,
                conf_indicateur12Accueil = :conf_indicateur12Accueil
            WHERE
                idPersonne = :idPersonne
        `,
            {
                idPersonne: idPersonne,
                conf_indicateur1Accueil: conf_indicateur1Accueil,
                conf_indicateur2Accueil: conf_indicateur2Accueil,
                conf_indicateur3Accueil: conf_indicateur3Accueil,
                conf_indicateur4Accueil: conf_indicateur4Accueil,
                conf_indicateur5Accueil: conf_indicateur5Accueil,
                conf_indicateur6Accueil: conf_indicateur6Accueil,
                conf_indicateur9Accueil: conf_indicateur9Accueil,
                conf_indicateur10Accueil: conf_indicateur10Accueil,
                conf_indicateur11Accueil: conf_indicateur11Accueil,
                conf_indicateur12Accueil: conf_indicateur12Accueil,
            },
        );

        if (enableLog) {
            logger.info("Revue des indicateurs d'accueil pour la personne " + idPersonne);
        }
    } catch (error) {
        logger.error(error);
    }
};

const majIndicateursProfil = async (idProfil) => {
    try {
        logger.info("Revue des indicateurs d'accueil pour le profil " + idProfil);

        let personnes = await db.query(
            `
            SELECT idPersonne FROM PROFILS_PERSONNES WHERE idProfil = :idProfil;
        `,
            {
                idProfil: idProfil,
            },
        );
        for (const personne of personnes) {
            await majIndicateursPersonne(personne.idPersonne, false);
        }
    } catch (error) {
        logger.error(error);
    }
};

const majNotificationsPersonne = async (idPersonne, enableLog) => {
    try {
        let personne = await db.query(
            `
            SELECT * FROM PERSONNE_REFERENTE p JOIN VIEW_HABILITATIONS h ON p.idPersonne = h.idPersonne WHERE p.idPersonne = :idPersonne;
        `,
            {
                idPersonne: idPersonne,
            },
        );
        personne = personne[0];

        const notif_lots_manquants =
            personne.notifications &&
            (personne.lots_lecture || personne.sac_lecture || personne.materiel_lecture) &&
            personne.notif_lots_manquants;
        const notif_lots_peremptions =
            personne.notifications &&
            (personne.lots_lecture || personne.sac_lecture || personne.materiel_lecture) &&
            personne.notif_lots_peremptions;
        const notif_lots_inventaires =
            personne.notifications &&
            (personne.lots_lecture || personne.sac_lecture || personne.materiel_lecture) &&
            personne.notif_lots_inventaires;
        const notif_lots_conformites =
            personne.notifications &&
            (personne.lots_lecture || personne.sac_lecture || personne.materiel_lecture) &&
            personne.notif_lots_conformites;
        const notif_reserves_manquants =
            personne.notifications && personne.reserve_lecture && personne.notif_reserves_manquants;
        const notif_reserves_peremptions =
            personne.notifications &&
            personne.reserve_lecture &&
            personne.notif_reserves_peremptions;
        const notif_reserves_inventaires =
            personne.notifications &&
            personne.reserve_lecture &&
            personne.notif_reserves_inventaires;
        const notif_vehicules_desinfections =
            personne.notifications &&
            personne.desinfections_lecture &&
            personne.notif_vehicules_desinfections;
        const notif_vehicules_health =
            personne.notifications &&
            personne.vehiculeHealth_lecture &&
            personne.notif_vehicules_health;
        const notif_tenues_stock =
            personne.notifications &&
            personne.tenuesCatalogue_lecture &&
            personne.notif_tenues_stock;
        const notif_tenues_retours =
            personne.notifications && personne.tenues_lecture && personne.notif_tenues_retours;
        const notif_benevoles_lots =
            personne.notifications &&
            personne.alertesBenevolesLots_lecture &&
            personne.notif_benevoles_lots;
        const notif_benevoles_vehicules =
            personne.notifications &&
            personne.alertesBenevolesVehicules_lecture &&
            personne.notif_benevoles_vehicules;
        const notif_benevoles_vhf =
            personne.notifications &&
            personne.alertesBenevolesVHF_lecture &&
            personne.notif_benevoles_vhf;
        const notif_benevoles_tenues =
            personne.notifications && personne.tenues_lecture && personne.notif_benevoles_tenues;
        const notif_consommations_lots =
            personne.notifications &&
            (personne.lots_lecture || personne.sac_lecture || personne.materiel_lecture) &&
            personne.notif_consommations_lots;

        await db.query(
            `
            UPDATE
                PERSONNE_REFERENTE
            SET
                notif_lots_manquants          = :notif_lots_manquants,
                notif_lots_peremptions        = :notif_lots_peremptions,
                notif_lots_inventaires        = :notif_lots_inventaires,
                notif_lots_conformites        = :notif_lots_conformites,
                notif_reserves_manquants      = :notif_reserves_manquants,
                notif_reserves_peremptions    = :notif_reserves_peremptions,
                notif_reserves_inventaires    = :notif_reserves_inventaires,
                notif_vehicules_health        = :notif_vehicules_health,
                notif_vehicules_desinfections = :notif_vehicules_desinfections,
                notif_tenues_stock            = :notif_tenues_stock,
                notif_tenues_retours          = :notif_tenues_retours,
                notif_benevoles_lots          = :notif_benevoles_lots,
                notif_benevoles_vehicules     = :notif_benevoles_vehicules,
                notif_benevoles_vhf           = :notif_benevoles_vhf,
                notif_benevoles_tenues        = :notif_benevoles_tenues,
                notif_consommations_lots      = :notif_consommations_lots
            WHERE
                idPersonne                    = :idPersonne
        `,
            {
                idPersonne: idPersonne,
                notif_lots_manquants: notif_lots_manquants,
                notif_lots_peremptions: notif_lots_peremptions,
                notif_lots_inventaires: notif_lots_inventaires,
                notif_lots_conformites: notif_lots_conformites,
                notif_reserves_manquants: notif_reserves_manquants,
                notif_reserves_peremptions: notif_reserves_peremptions,
                notif_reserves_inventaires: notif_reserves_inventaires,
                notif_vehicules_desinfections: notif_vehicules_desinfections,
                notif_vehicules_health: notif_vehicules_health,
                notif_tenues_stock: notif_tenues_stock,
                notif_tenues_retours: notif_tenues_retours,
                notif_benevoles_lots: notif_benevoles_lots,
                notif_benevoles_vehicules: notif_benevoles_vehicules,
                notif_benevoles_vhf: notif_benevoles_vhf,
                notif_benevoles_tenues: notif_benevoles_tenues,
                notif_consommations_lots: notif_consommations_lots,
            },
        );

        if (enableLog) {
            logger.info('Revue des notifications pour la personne ' + idPersonne);
        }
    } catch (error) {
        logger.error(error);
    }
};

const majNotificationsProfil = async (idProfil) => {
    try {
        logger.info('Revue des notifications pour le profil ' + idProfil);

        let personnes = await db.query(
            `
            SELECT idPersonne FROM PROFILS_PERSONNES WHERE idProfil = :idProfil;
        `,
            {
                idProfil: idProfil,
            },
        );
        for (const personne of personnes) {
            await majNotificationsPersonne(personne.idPersonne, false);
        }
    } catch (error) {
        logger.error(error);
    }
};

const majValideursPersonne = async (enableLog) => {
    try {
        await db.query(`
            DELETE
                CENTRE_COUTS_PERSONNES
            FROM
                CENTRE_COUTS_PERSONNES
                INNER JOIN VIEW_HABILITATIONS ON CENTRE_COUTS_PERSONNES.idPersonne = VIEW_HABILITATIONS.idPersonne
            WHERE
                VIEW_HABILITATIONS.cout_etreEnCharge = 0
                OR
                VIEW_HABILITATIONS.cout_etreEnCharge IS NULL;
        `);

        if (enableLog) {
            logger.info('Nettoyage des personnes des valideurs par défaut des commandes');
        }
    } catch (error) {
        logger.error(error);
    }
};

const cleanPersonnesExternes = async () => {
    try {
        let externes = await db.query(`
            SELECT
                *
            FROM
                PERSONNE_EXTERNE
        `);
        for (const ext of externes) {
            let affectationsTenues = await db.query(
                `
                SELECT
                    COUNT(idTenue) as nbTenues
                FROM
                    TENUES_AFFECTATION
                WHERE
                    idExterne = :idExterne
            `,
                {
                    idExterne: ext.idExterne,
                },
            );

            let cautions = await db.query(
                `
                SELECT
                    COUNT(idCaution) as nbCautions
                FROM
                    CAUTIONS
                WHERE
                    idExterne = :idExterne
            `,
                {
                    idExterne: ext.idExterne,
                },
            );

            if (affectationsTenues[0].nbTenues == 0 && cautions[0].nbCautions == 0) {
                await db.query(
                    `
                    DELETE FROM
                        PERSONNE_EXTERNE
                    WHERE
                        idExterne = :idExterne
                `,
                    {
                        idExterne: ext.idExterne,
                    },
                );
            }
        }
    } catch (error) {
        logger.error(error);
    }
};

module.exports = {
    majLdapOneUser,
    deconnecterUtilisateur,
    deconnecterProfil,
    deconnecterToutLeMonde,
    updateLastConnexion,
    checkPwdReinitEnable,
    clearPwdReinitTable,
    cnilAnonyme,
    cnilAnonymeCron,
    majIndicateursPersonne,
    majIndicateursProfil,
    majNotificationsPersonne,
    majNotificationsProfil,
    majValideursPersonne,
    cleanPersonnesExternes,
};
