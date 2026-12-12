// Rapports de consommation des bénévoles : saisie et reconditionnement (sockets), comptabilisation
const db = require('../db');
const logger = require('../winstonLogger');
const fonctionsMail = require('./fonctionsMail');
const { checkOneConf } = require('./conformite');

const checkFunctionnalityBenevolesEnabled = async () => {
    try {
        const getConfig = await db.query(`
            SELECT
                consommation_benevoles,
                alertes_benevoles_lots,
                alertes_benevoles_vehicules,
                alertes_benevoles_vhf,
                tenues_benevoles_suivi
            FROM
                CONFIG
        `);
        if (
            getConfig[0].consommation_benevoles == true ||
            getConfig[0].alertes_benevoles_lots == true ||
            getConfig[0].alertes_benevoles_vehicules == true ||
            getConfig[0].alertes_benevoles_vhf == true ||
            getConfig[0].tenues_benevoles_suivi == true
        ) {
            return true;
        } else {
            return false;
        }
    } catch (error) {
        logger.error(error);
        return false;
    }
};

const ajouterItemConsommation = async (element) => {
    try {
        let verifFonctionnalite = await checkFunctionnalityBenevolesEnabled();
        if (verifFonctionnalite == false) {
            return;
        }

        const getExistingElement = await db.query(
            `
            SELECT
                *
            FROM
                LOTS_CONSOMMATION_MATERIEL
            WHERE
                idLot = :idLot
                AND
                idMaterielCatalogue = :idMaterielCatalogue
                AND
                idConsommation = :idConsommation
        `,
            {
                idLot: element.idLot,
                idMaterielCatalogue: element.idMaterielCatalogue,
                idConsommation: element.idConsommation,
            },
        );

        if (getExistingElement.length == 0) {
            await db.query(
                `
                INSERT INTO
                    LOTS_CONSOMMATION_MATERIEL
                SET
                    idConsommation = :idConsommation,
                    idMaterielCatalogue = :idMaterielCatalogue,
                    idLot = :idLot,
                    quantiteConsommation = :quantiteConsommation,
                    idConteneur = null,
                    traiteOperateur = false
            `,
                {
                    idConsommation: element.idConsommation || null,
                    idMaterielCatalogue: element.idMaterielCatalogue || null,
                    idLot: element.idLot || null,
                    quantiteConsommation: element.quantiteConsommation || null,
                },
            );

            const getLast = await db.query(`
                SELECT
                    m.*,
                    l.libelleLot,
                    c.libelleMateriel,
                    res.libelleConteneur
                FROM
                    LOTS_CONSOMMATION_MATERIEL m
                    LEFT OUTER JOIN LOTS_LOTS l ON m.idLot = l.idLot
                    LEFT OUTER JOIN VIEW_MATERIEL_CATALOGUE_OPE c ON m.idMaterielCatalogue = c.idMaterielCatalogue
                    LEFT OUTER JOIN RESERVES_CONTENEUR res ON m.idConteneur = res.idConteneur
                ORDER BY
                    m.idConsommationMateriel DESC
                LIMIT 1
            `);
            return getLast[0];
        } else {
            await db.query(
                `
                UPDATE
                    LOTS_CONSOMMATION_MATERIEL
                SET
                    quantiteConsommation = quantiteConsommation + :quantiteConsommation
                WHERE
                    idConsommationMateriel = :idConsommationMateriel
            `,
                {
                    idConsommationMateriel: getExistingElement[0].idConsommationMateriel || null,
                    quantiteConsommation: element.quantiteConsommation || null,
                },
            );

            const getUpdated = await db.query(
                `
                SELECT
                    m.*,
                    l.libelleLot,
                    c.libelleMateriel,
                    res.libelleConteneur
                FROM
                    LOTS_CONSOMMATION_MATERIEL m
                    LEFT OUTER JOIN LOTS_LOTS l ON m.idLot = l.idLot
                    LEFT OUTER JOIN VIEW_MATERIEL_CATALOGUE_OPE c ON m.idMaterielCatalogue = c.idMaterielCatalogue
                    LEFT OUTER JOIN RESERVES_CONTENEUR res ON m.idConteneur = res.idConteneur
                WHERE
                    m.idConsommationMateriel = :idConsommationMateriel
            `,
                {
                    idConsommationMateriel: getExistingElement[0].idConsommationMateriel || null,
                },
            );
            return getUpdated[0];
        }
    } catch (error) {
        logger.error(error);
    }
};

const updateItemConsommation = async (element) => {
    try {
        let verifFonctionnalite = await checkFunctionnalityBenevolesEnabled();
        if (verifFonctionnalite == false) {
            return;
        }

        const getExistingElement = await db.query(
            `
            SELECT
                *
            FROM
                LOTS_CONSOMMATION_MATERIEL
            WHERE
                idLot = :idLot
                AND
                idMaterielCatalogue = :idMaterielCatalogue
                AND
                idConsommation = :idConsommation
        `,
            {
                idLot: element.idLot,
                idMaterielCatalogue: element.idMaterielCatalogue,
                idConsommation: element.idConsommation,
            },
        );

        if (
            getExistingElement.length == 0 ||
            (getExistingElement.length == 1 &&
                getExistingElement[0].idConsommationMateriel == element.idConsommationMateriel)
        ) {
            await db.query(
                `
                UPDATE
                    LOTS_CONSOMMATION_MATERIEL
                SET
                    idLot = :idLot,
                    quantiteConsommation = :quantiteConsommation
                WHERE
                    idConsommationMateriel = :idConsommationMateriel
            `,
                {
                    idConsommationMateriel: element.idConsommationMateriel || null,
                    idLot: element.idLot || null,
                    quantiteConsommation: element.quantiteConsommation || null,
                },
            );

            const getItem = await db.query(
                `
                SELECT
                    m.*,
                    l.libelleLot,
                    c.libelleMateriel,
                    res.libelleConteneur
                FROM
                    LOTS_CONSOMMATION_MATERIEL m
                    LEFT OUTER JOIN LOTS_LOTS l ON m.idLot = l.idLot
                    LEFT OUTER JOIN VIEW_MATERIEL_CATALOGUE_OPE c ON m.idMaterielCatalogue = c.idMaterielCatalogue
                    LEFT OUTER JOIN RESERVES_CONTENEUR res ON m.idConteneur = res.idConteneur
                WHERE
                    idConsommationMateriel = :idConsommationMateriel
            `,
                {
                    idConsommationMateriel: element.idConsommationMateriel || null,
                },
            );
            return { toUpdate: getItem[0], toDelete: null };
        } else {
            await db.query(
                `
                UPDATE
                    LOTS_CONSOMMATION_MATERIEL
                SET
                    quantiteConsommation = quantiteConsommation + :quantiteConsommation
                WHERE
                    idConsommationMateriel = :idConsommationMateriel
            `,
                {
                    idConsommationMateriel: getExistingElement[0].idConsommationMateriel || null,
                    quantiteConsommation: element.quantiteConsommation || null,
                },
            );

            await db.query(
                `
                DELETE FROM
                    LOTS_CONSOMMATION_MATERIEL
                WHERE
                    idConsommationMateriel = :idConsommationMateriel
            `,
                {
                    idConsommationMateriel: element.idConsommationMateriel || null,
                },
            );

            const getUpdated = await db.query(
                `
                SELECT
                    m.*,
                    l.libelleLot,
                    c.libelleMateriel,
                    res.libelleConteneur
                FROM
                    LOTS_CONSOMMATION_MATERIEL m
                    LEFT OUTER JOIN LOTS_LOTS l ON m.idLot = l.idLot
                    LEFT OUTER JOIN VIEW_MATERIEL_CATALOGUE_OPE c ON m.idMaterielCatalogue = c.idMaterielCatalogue
                    LEFT OUTER JOIN RESERVES_CONTENEUR res ON m.idConteneur = res.idConteneur
                WHERE
                    m.idConsommationMateriel = :idConsommationMateriel
            `,
                {
                    idConsommationMateriel: getExistingElement[0].idConsommationMateriel || null,
                },
            );
            return { toUpdate: getUpdated[0], toDelete: element.idConsommationMateriel };
        }
    } catch (error) {
        logger.error(error);
    }
};

const supprimerItemConsommation = async (idConsommationMateriel) => {
    try {
        let verifFonctionnalite = await checkFunctionnalityBenevolesEnabled();
        if (verifFonctionnalite == false) {
            return;
        }

        await db.query(
            `
            DELETE FROM
                LOTS_CONSOMMATION_MATERIEL
            WHERE
                idConsommationMateriel = :idConsommationMateriel
        `,
            {
                idConsommationMateriel: idConsommationMateriel,
            },
        );
    } catch (error) {
        logger.error(error);
    }
};

const terminerSaisieConsommation = async (data) => {
    try {
        let verifFonctionnalite = await checkFunctionnalityBenevolesEnabled();
        if (verifFonctionnalite == false) {
            return;
        }

        await db.query(
            `
            UPDATE
                LOTS_CONSOMMATION
            SET
                commentairesConsommation = :commentairesConsommation,
                declarationEnCours = true,
                reapproEnCours = true
            WHERE
                idConsommation = :idConsommation
        `,
            {
                idConsommation: data.idConsommation || null,
                commentairesConsommation: data.commentairesConsommation || null,
            },
        );
    } catch (error) {
        logger.error(error);
    }
};

const updateReconditionnementConsommation = async (element) => {
    try {
        let verifFonctionnalite = await checkFunctionnalityBenevolesEnabled();
        if (verifFonctionnalite == false) {
            return;
        }

        await db.query(
            `
            UPDATE
                LOTS_CONSOMMATION_MATERIEL
            SET
                idConteneur = :idConteneur
            WHERE
                idConsommationMateriel = :idConsommationMateriel
        `,
            {
                idConsommationMateriel: element.idConsommationMateriel || null,
                idConteneur: element.idConteneur > 0 ? element.idConteneur : null,
            },
        );

        const getItem = await db.query(
            `
            SELECT
                m.*,
                l.libelleLot,
                c.libelleMateriel,
                res.libelleConteneur
            FROM
                LOTS_CONSOMMATION_MATERIEL m
                LEFT OUTER JOIN LOTS_LOTS l ON m.idLot = l.idLot
                LEFT OUTER JOIN VIEW_MATERIEL_CATALOGUE_OPE c ON m.idMaterielCatalogue = c.idMaterielCatalogue
                LEFT OUTER JOIN RESERVES_CONTENEUR res ON m.idConteneur = res.idConteneur
            WHERE
                idConsommationMateriel = :idConsommationMateriel
        `,
            {
                idConsommationMateriel: element.idConsommationMateriel || null,
            },
        );
        return { toUpdate: getItem[0], toDelete: null };
    } catch (error) {
        logger.error(error);
    }
};

const terminerReconditionnementConsommation = async (data) => {
    try {
        let verifFonctionnalite = await checkFunctionnalityBenevolesEnabled();
        if (verifFonctionnalite == false) {
            return;
        }

        await db.query(
            `
            UPDATE
                LOTS_CONSOMMATION
            SET
                commentairesConsommation = :commentairesConsommation,
                declarationEnCours = false,
                reapproEnCours = false
            WHERE
                idConsommation = :idConsommation
        `,
            {
                idConsommation: data.idConsommation || null,
                commentairesConsommation: data.commentairesConsommation || null,
            },
        );

        const usersToNotify = await db.query(`
            SELECT
                idPersonne
            FROM
                VIEW_HABILITATIONS
            WHERE
                notif_consommations_lots = true
                AND
                notifications = true
                AND
                mailPersonne IS NOT NULL
                AND
                mailPersonne <> ""
        `);
        for (const personne of usersToNotify) {
            await fonctionsMail.registerToMailQueue({
                typeMail: 'finDeclarationConso',
                idPersonne: personne.idPersonne,
                idObject: data.idConsommation,
            });
        }
    } catch (error) {
        logger.error(error);
    }
};

const validerUnElementConsomme = async (idConsommationMateriel) => {
    try {
        let itemFromConso = await db.query(
            `
            SELECT
                *
            FROM
                LOTS_CONSOMMATION_MATERIEL
            WHERE
                idConsommationMateriel = :idConsommationMateriel
        `,
            {
                idConsommationMateriel: idConsommationMateriel || null,
            },
        );
        itemFromConso = itemFromConso[0];

        if (itemFromConso.traiteOperateur == false) {
            if (
                itemFromConso.idConteneur &&
                itemFromConso.idConteneur != null &&
                itemFromConso.idConteneur > 0
            ) {
                await db.query(
                    `
                    UPDATE
                        RESERVES_MATERIEL
                    SET
                        quantiteReserve = quantiteReserve - :quantiteConsommation
                    WHERE
                        idConteneur = :idConteneur
                        AND
                        idMaterielCatalogue = :idMaterielCatalogue
                `,
                    {
                        quantiteConsommation: itemFromConso.quantiteConsommation || 0,
                        idConteneur: itemFromConso.idConteneur || null,
                        idMaterielCatalogue: itemFromConso.idMaterielCatalogue || null,
                    },
                );
            } else {
                //décompte le lot
                await db.query(
                    `
                    UPDATE
                        MATERIEL_ELEMENT e
                        LEFT OUTER JOIN MATERIEL_EMPLACEMENT em ON e.idEmplacement = em.idEmplacement
                        LEFT OUTER JOIN MATERIEL_SAC s ON em.idSac = s.idSac
                    SET
                        e.quantite = e.quantite - :quantiteConsommation
                    WHERE
                        s.idLot = :idLot
                        AND
                        idMaterielCatalogue = :idMaterielCatalogue
                `,
                    {
                        quantiteConsommation: itemFromConso.quantiteConsommation || 0,
                        idLot: itemFromConso.idLot || null,
                        idMaterielCatalogue: itemFromConso.idMaterielCatalogue || null,
                    },
                );
                await checkOneConf(itemFromConso.idLot);
            }

            await db.query(
                `
                UPDATE
                    LOTS_CONSOMMATION_MATERIEL
                SET
                    traiteOperateur = true
                WHERE
                    idConsommationMateriel = :idConsommationMateriel
            `,
                {
                    idConsommationMateriel: idConsommationMateriel || null,
                },
            );

            return true;
        } else {
            return false;
        }
    } catch (error) {
        logger.error(error);
    }
};

const comptabiliserToutesConsommations = async () => {
    try {
        const getConfig = await db.query(`
            SELECT
                consommation_benevoles_auto
            FROM
                CONFIG
        `);
        if (getConfig[0].consommation_benevoles_auto == true) {
            logger.debug(
                'Lancement du traitement auto des consommations de bénévoles car paramètre actif',
            );
            let elements = await db.query(`
                SELECT
                    idConsommationMateriel
                FROM
                    LOTS_CONSOMMATION_MATERIEL m
                    LEFT OUTER JOIN LOTS_CONSOMMATION c ON m.idConsommation = c.idConsommation
                WHERE
                    c.declarationEnCours = false
                    AND
                    c.reapproEnCours = false
                    AND
                    m.traiteOperateur = false
            `);
            for (const element of elements) {
                await validerUnElementConsomme(element.idConsommationMateriel);
            }
        } else {
            logger.debug(
                'Annulation du traitement auto des consommations de bénévoles car paramètre désactivé',
            );
        }
    } catch (error) {
        logger.error(error);
    }
};

module.exports = {
    checkFunctionnalityBenevolesEnabled,
    ajouterItemConsommation,
    updateItemConsommation,
    supprimerItemConsommation,
    terminerSaisieConsommation,
    updateReconditionnementConsommation,
    terminerReconditionnementConsommation,
    validerUnElementConsomme,
    comptabiliserToutesConsommations,
};
