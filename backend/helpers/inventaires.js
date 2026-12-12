// Inventaires des lots et des conteneurs de réserve : saisie partagée (sockets), validation, figement et lissage
const db = require('../db');
const logger = require('../winstonLogger');
const { checkOneConf } = require('./conformite');

const updateInventaireLotItem = async (element) => {
    try {
        await db.query(
            `
            UPDATE
                LOTS_INVENTAIRES_TEMP
            SET
                quantiteInventoriee = :quantiteInventoriee,
                peremptionInventoriee = :peremptionInventoriee
            WHERE
                idElement = :idElement
        `,
            {
                quantiteInventoriee: Number(element.quantiteInventoriee) || null,
                peremptionInventoriee: element.peremptionInventoriee || null,
                idElement: element.idElement || null,
            },
        );
    } catch (error) {
        logger.error(error);
    }
};

const initiateOldValuesInventaireLot = async (idInventaire) => {
    try {
        await db.query(
            `
            UPDATE
                LOTS_INVENTAIRES_TEMP
            SET
                quantiteInventoriee = quantiteAvantInventaire,
                peremptionInventoriee = peremptionAvantInventaire
            WHERE
                idInventaire = :idInventaire
        `,
            {
                idInventaire: idInventaire || null,
            },
        );
    } catch (error) {
        logger.error(error);
    }
};

const validerInventaireLot = async (idInventaire, commentairesInventaire) => {
    try {
        let getLot = await db.query(
            `
            SELECT
                idLot
            FROM
                INVENTAIRES
            WHERE
                idInventaire = :idInventaire
        `,
            {
                idInventaire: idInventaire,
            },
        );
        const idLot = getLot[0].idLot;

        let elementsDeInventaire = await db.query(
            `
            SELECT
                *
            FROM
                LOTS_INVENTAIRES_TEMP
            WHERE
                idInventaire = :idInventaire
        `,
            {
                idInventaire: idInventaire,
            },
        );
        for (const element of elementsDeInventaire) {
            await db.query(
                `
                UPDATE
                    MATERIEL_ELEMENT
                SET
                    quantite = :quantite,
                    peremption = :peremption
                WHERE
                    idElement = :idElement
            `,
                {
                    idElement: element.idElement,
                    quantite: element.quantiteInventoriee || 0,
                    peremption: element.peremptionInventoriee || null,
                },
            );
        }

        await figeInventaireLot(idLot, idInventaire);

        await db.query(
            `
            DELETE FROM
                LOTS_INVENTAIRES_TEMP
            WHERE
                idInventaire = :idInventaire
        `,
            {
                idInventaire: idInventaire,
            },
        );

        await db.query(
            `
            UPDATE
                INVENTAIRES
            SET
                inventaireEnCours = false,
                commentairesInventaire = :commentairesInventaire
            WHERE
                idInventaire = :idInventaire
        `,
            {
                idInventaire: idInventaire,
                commentairesInventaire: commentairesInventaire,
            },
        );

        await db.query(
            `
            UPDATE
                LOTS_LOTS
            SET
                inventaireEnCours = false
            WHERE
                idLot = :idLot
        `,
            {
                idLot: idLot,
            },
        );

        await checkOneConf(idLot);
    } catch (error) {
        logger.error(error);
    }
};

const figeInventaireLot = async (idLot, idInventaire) => {
    try {
        await db.query(
            `
            INSERT INTO
                INVENTAIRES_CONTENUS(idInventaire, idMaterielCatalogue, quantiteInventaire, peremptionInventaire)
            SELECT
                :idInventaire as idInventaire,
                e.idMaterielCatalogue as idMaterielCatalogue,
                SUM(e.quantite) as quantiteInventaire,
                MIN(e.peremption) as peremptionInventaire
            FROM
                MATERIEL_ELEMENT e
                LEFT OUTER JOIN MATERIEL_EMPLACEMENT emp ON e.idEmplacement = emp.idEmplacement
                LEFT OUTER JOIN MATERIEL_SAC s ON emp.idSac = s.idSac
            WHERE
                s.idLot = :idLot
            GROUP BY
                e.idMaterielCatalogue
        `,
            {
                idInventaire: idInventaire,
                idLot: idLot,
            },
        );
    } catch (error) {
        logger.error(error);
    }
};

const lissageInventaireLot = async (idInventaire) => {
    try {
        logger.info("Lancement du lissage de l'inventaire de lot " + idInventaire);

        let itemsAGerer = await db.query(
            `
            SELECT
                idInventaire,
                idMaterielCatalogue
            FROM
                (SELECT *, COUNT(idInventaire) as nbApparission FROM INVENTAIRES_CONTENUS WHERE idInventaire = :idInventaire GROUP BY idInventaire, idMaterielCatalogue) as compte
            WHERE
                compte.nbApparission > 1
        ;`,
            {
                idInventaire: idInventaire,
            },
        );

        for (const item of itemsAGerer) {
            let lignesMultiples = await db.query(
                `
                SELECT
                    *
                FROM
                    INVENTAIRES_CONTENUS
                WHERE
                    idInventaire = :idInventaire
                    AND
                    idMaterielCatalogue = :idMaterielCatalogue
            ;`,
                {
                    idInventaire: item.idInventaire,
                    idMaterielCatalogue: item.idMaterielCatalogue,
                },
            );

            let quantiteFinale = 0;
            let peremptionFinale = null;
            for (const ligne of lignesMultiples) {
                quantiteFinale += ligne.quantiteInventaire;
                if (ligne.peremptionInventaire && ligne.peremptionInventaire != null) {
                    if (peremptionFinale == null) {
                        peremptionFinale = new Date(ligne.peremptionInventaire);
                    } else {
                        peremptionFinale = new Date(
                            Math.min(
                                new Date(peremptionFinale),
                                new Date(ligne.peremptionInventaire),
                            ),
                        );
                    }
                }
            }

            await db.query(
                `
                DELETE FROM
                    INVENTAIRES_CONTENUS
                WHERE
                    idInventaire = :idInventaire
                    AND
                    idMaterielCatalogue = :idMaterielCatalogue
            ;`,
                {
                    idInventaire: item.idInventaire,
                    idMaterielCatalogue: item.idMaterielCatalogue,
                },
            );

            await db.query(
                `
                INSERT INTO
                    INVENTAIRES_CONTENUS
                SET
                    idInventaire = :idInventaire,
                    idMaterielCatalogue = :idMaterielCatalogue,
                    quantiteInventaire = :quantiteInventaire,
                    peremptionInventaire = :peremptionInventaire
            ;`,
                {
                    idInventaire: item.idInventaire,
                    idMaterielCatalogue: item.idMaterielCatalogue,
                    quantiteInventaire: quantiteFinale || 0,
                    peremptionInventaire: peremptionFinale || null,
                },
            );
        }

        logger.info("Fin du lissage de l'inventaire de lot " + idInventaire);
    } catch (error) {
        logger.error(error);
    }
};

const lissageTousInventairesLots = async () => {
    try {
        let inventairesEnDefaut = await db.query(`
            SELECT
                idInventaire
            FROM
                (SELECT *, COUNT(idInventaire) as nbApparission FROM INVENTAIRES_CONTENUS GROUP BY idInventaire, idMaterielCatalogue) as compte
            WHERE
                compte.nbApparission > 1
        ;`);
        for (const inventaire of inventairesEnDefaut) {
            await lissageInventaireLot(inventaire.idInventaire);
        }
    } catch (error) {
        logger.error(error);
    }
};

const updateInventaireReserveItem = async (element) => {
    try {
        await db.query(
            `
            UPDATE
                RESERVES_INVENTAIRES_TEMP
            SET
                quantiteInventoriee = :quantiteInventoriee,
                peremptionInventoriee = :peremptionInventoriee
            WHERE
                idReserveElement = :idReserveElement
        `,
            {
                quantiteInventoriee: Number(element.quantiteInventoriee) || null,
                peremptionInventoriee: element.peremptionInventoriee || null,
                idReserveElement: element.idReserveElement || null,
            },
        );
    } catch (error) {
        logger.error(error);
    }
};

const initiateOldValuesInventaireReserve = async (idReserveInventaire) => {
    try {
        await db.query(
            `
            UPDATE
                RESERVES_INVENTAIRES_TEMP
            SET
                quantiteInventoriee = quantiteAvantInventaire,
                peremptionInventoriee = peremptionAvantInventaire
            WHERE
                idReserveInventaire = :idReserveInventaire
        `,
            {
                idReserveInventaire: idReserveInventaire || null,
            },
        );
    } catch (error) {
        logger.error(error);
    }
};

const validerInventaireReserve = async (idReserveInventaire, commentairesInventaire) => {
    try {
        let getLot = await db.query(
            `
            SELECT
                idConteneur
            FROM
                RESERVES_INVENTAIRES
            WHERE
                idReserveInventaire = :idReserveInventaire
        `,
            {
                idReserveInventaire: idReserveInventaire,
            },
        );
        const idConteneur = getLot[0].idConteneur;

        let elementsDeInventaire = await db.query(
            `
            SELECT
                *
            FROM
                RESERVES_INVENTAIRES_TEMP
            WHERE
                idReserveInventaire = :idReserveInventaire
        `,
            {
                idReserveInventaire: idReserveInventaire,
            },
        );
        for (const element of elementsDeInventaire) {
            await db.query(
                `
                UPDATE
                    RESERVES_MATERIEL
                SET
                    quantiteReserve = :quantiteReserve,
                    peremptionReserve = :peremptionReserve
                WHERE
                    idReserveElement = :idReserveElement
            `,
                {
                    idReserveElement: element.idReserveElement,
                    quantiteReserve: element.quantiteInventoriee || 0,
                    peremptionReserve: element.peremptionInventoriee || null,
                },
            );
        }

        await figeInventaireReserve(idConteneur, idReserveInventaire);

        await db.query(
            `
            DELETE FROM
                RESERVES_INVENTAIRES_TEMP
            WHERE
                idReserveInventaire = :idReserveInventaire
        `,
            {
                idReserveInventaire: idReserveInventaire,
            },
        );

        await db.query(
            `
            UPDATE
                RESERVES_INVENTAIRES
            SET
                inventaireEnCours = false,
                commentairesInventaire = :commentairesInventaire
            WHERE
                idReserveInventaire = :idReserveInventaire
        `,
            {
                idReserveInventaire: idReserveInventaire,
                commentairesInventaire: commentairesInventaire,
            },
        );

        await db.query(
            `
            UPDATE
                RESERVES_CONTENEUR
            SET
                inventaireEnCours = false
            WHERE
                idConteneur = :idConteneur
        `,
            {
                idConteneur: idConteneur,
            },
        );
    } catch (error) {
        logger.error(error);
    }
};

const figeInventaireReserve = async (idConteneur, idReserveInventaire) => {
    try {
        await db.query(
            `
            INSERT INTO
                RESERVES_INVENTAIRES_CONTENUS(idReserveInventaire, idMaterielCatalogue, quantiteInventaire, peremptionInventaire)
            SELECT
                :idReserveInventaire as idReserveInventaire,
                idMaterielCatalogue as idMaterielCatalogue,
                SUM(quantiteReserve) as quantiteInventaire,
                MIN(peremptionReserve) as peremptionInventaire
            FROM
                RESERVES_MATERIEL
            WHERE
                idConteneur = :idConteneur
            GROUP BY
                idMaterielCatalogue
        `,
            {
                idConteneur: idConteneur,
                idReserveInventaire: idReserveInventaire,
            },
        );
    } catch (error) {
        logger.error(error);
    }
};

const lissageInventaireReserve = async (idReserveInventaire) => {
    try {
        logger.info("Lancement du lissage de l'inventaire de reserve " + idReserveInventaire);

        let itemsAGerer = await db.query(
            `
            SELECT
                idReserveInventaire,
                idMaterielCatalogue
            FROM
                (SELECT *, COUNT(idReserveInventaire) as nbApparission FROM RESERVES_INVENTAIRES_CONTENUS WHERE idReserveInventaire = :idReserveInventaire GROUP BY idReserveInventaire, idMaterielCatalogue) as compte
            WHERE
                compte.nbApparission > 1
        ;`,
            {
                idReserveInventaire: idReserveInventaire,
            },
        );

        for (const item of itemsAGerer) {
            let lignesMultiples = await db.query(
                `
                SELECT
                    *
                FROM
                    RESERVES_INVENTAIRES_CONTENUS
                WHERE
                    idReserveInventaire = :idReserveInventaire
                    AND
                    idMaterielCatalogue = :idMaterielCatalogue
            ;`,
                {
                    idReserveInventaire: item.idReserveInventaire,
                    idMaterielCatalogue: item.idMaterielCatalogue,
                },
            );

            let quantiteFinale = 0;
            let peremptionFinale = null;
            for (const ligne of lignesMultiples) {
                quantiteFinale += ligne.quantiteInventaire;
                if (ligne.peremptionInventaire && ligne.peremptionInventaire != null) {
                    if (peremptionFinale == null) {
                        peremptionFinale = new Date(ligne.peremptionInventaire);
                    } else {
                        peremptionFinale = new Date(
                            Math.min(
                                new Date(peremptionFinale),
                                new Date(ligne.peremptionInventaire),
                            ),
                        );
                    }
                }
            }

            await db.query(
                `
                DELETE FROM
                    RESERVES_INVENTAIRES_CONTENUS
                WHERE
                    idReserveInventaire = :idReserveInventaire
                    AND
                    idMaterielCatalogue = :idMaterielCatalogue
            ;`,
                {
                    idReserveInventaire: item.idReserveInventaire,
                    idMaterielCatalogue: item.idMaterielCatalogue,
                },
            );

            await db.query(
                `
                INSERT INTO
                    RESERVES_INVENTAIRES_CONTENUS
                SET
                    idReserveInventaire = :idReserveInventaire,
                    idMaterielCatalogue = :idMaterielCatalogue,
                    quantiteInventaire = :quantiteInventaire,
                    peremptionInventaire = :peremptionInventaire
            ;`,
                {
                    idReserveInventaire: item.idReserveInventaire,
                    idMaterielCatalogue: item.idMaterielCatalogue,
                    quantiteInventaire: quantiteFinale || 0,
                    peremptionInventaire: peremptionFinale || null,
                },
            );
        }

        logger.info("Fin du lissage de l'inventaire de reserve " + idReserveInventaire);
    } catch (error) {
        logger.error(error);
    }
};

const lissageTousInventairesReserves = async () => {
    try {
        let inventairesEnDefaut = await db.query(`
            SELECT
                idReserveInventaire
            FROM
                (SELECT *, COUNT(idReserveInventaire) as nbApparission FROM RESERVES_INVENTAIRES_CONTENUS GROUP BY idReserveInventaire, idMaterielCatalogue) as compte
            WHERE
                compte.nbApparission > 1
        ;`);
        for (const inventaire of inventairesEnDefaut) {
            await lissageInventaireReserve(inventaire.idReserveInventaire);
        }
    } catch (error) {
        logger.error(error);
    }
};

module.exports = {
    updateInventaireLotItem,
    initiateOldValuesInventaireLot,
    validerInventaireLot,
    lissageTousInventairesLots,
    updateInventaireReserveItem,
    initiateOldValuesInventaireReserve,
    validerInventaireReserve,
    lissageTousInventairesReserves,
};
