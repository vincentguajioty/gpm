// Suppressions : commandes, centres de coûts, fournisseurs
const db = require('../db');
const logger = require('../winstonLogger');
const circuitCommandes = require('./circuitCommandes');

const centreCoutsDelete = async (idLogger, idCentreDeCout) => {
    try {
        logger.info('Suppression du centre de couts ' + idCentreDeCout, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM CENTRE_COUTS WHERE idCentreDeCout = :idCentreDeCout
        ;`,
            {
                idCentreDeCout: idCentreDeCout,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            DELETE FROM CENTRE_COUTS_PERSONNES WHERE idCentreDeCout = :idCentreDeCout
        ;`,
            {
                idCentreDeCout: idCentreDeCout,
            },
        );

        await db.query(
            `
            UPDATE COMMANDES SET integreCentreCouts = 0, idCentreDeCout = Null WHERE idCentreDeCout = :idCentreDeCout
        ;`,
            {
                idCentreDeCout: idCentreDeCout,
            },
        );

        let operationsToDelete = await db.query(
            `
            SELECT * FROM CENTRE_COUTS_OPERATIONS WHERE idCentreDeCout = :idCentreDeCout
        ;`,
            {
                idCentreDeCout: idCentreDeCout,
            },
        );
        for (const ope of operationsToDelete) {
            await centreCoutsOperationsDelete('SYSTEM', ope.idOperations);
        }

        let documentsToDrop = await db.query(
            `
            SELECT * FROM DOCUMENTS_CENTRE_COUTS WHERE idCentreDeCout = :idCentreDeCout
        ;`,
            {
                idCentreDeCout: idCentreDeCout,
            },
        );
        for (const doc of documentsToDrop) {
            await centreCoutsDocDelete('SYSTEM', doc.idDocCouts);
        }

        await db.query(
            `
            DELETE FROM CENTRE_COUTS WHERE idCentreDeCout = :idCentreDeCout
        ;`,
            {
                idCentreDeCout: idCentreDeCout,
            },
        );

        logger.info('Suppression réussie du centre de couts ' + idCentreDeCout, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info('Suppression en échec du centre de couts ' + idCentreDeCout, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const centreCoutsDocDelete = async (idLogger, idDocCouts) => {
    try {
        logger.info('Suppression du document de centre de couts ' + idDocCouts, {
            idPersonne: idLogger,
        });

        let getInitialData = await db.query(
            `
            SELECT * FROM DOCUMENTS_CENTRE_COUTS WHERE idDocCouts = :idDocCouts
        ;`,
            {
                idDocCouts: idDocCouts,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        if (getInitialData[0].urlFichierDocCouts != null) {
            const { unlink } = require('fs');
            unlink('uploads/centresCouts/' + getInitialData[0].urlFichierDocCouts, (err) => {
                if (err) {
                    logger.error(err);
                }
            });
        } else {
            logger.warn(
                'Suppression du fichier physique impossible pour le document de centre de couts ' +
                    idDocCouts +
                    ' car URL manquante en DB',
                { idPersonne: idLogger },
            );
        }

        await db.query(
            `
            DELETE FROM DOCUMENTS_CENTRE_COUTS WHERE idDocCouts = :idDocCouts
        ;`,
            {
                idDocCouts: idDocCouts,
            },
        );

        logger.info('Suppression réussie du document de centre de couts ' + idDocCouts, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info('Suppression en échec du document de centre de couts ' + idDocCouts, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const centreCoutsGerantDelete = async (idLogger, idGerant) => {
    try {
        logger.info('Suppression du gérant ' + idGerant, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM CENTRE_COUTS_PERSONNES WHERE idGerant = :idGerant
        ;`,
            {
                idGerant: idGerant,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            DELETE FROM CENTRE_COUTS_PERSONNES WHERE idGerant = :idGerant
        ;`,
            {
                idGerant: idGerant,
            },
        );

        logger.info('Suppression réussie du gérant ' + idGerant, { idPersonne: idLogger });
        return true;
    } catch (error) {
        logger.info('Suppression en échec du gérant ' + idGerant, { idPersonne: idLogger });
        logger.error(error);
        return false;
    }
};

const centreCoutsOperationsDelete = async (idLogger, idOperations) => {
    try {
        logger.info("Suppression de l'opération " + idOperations, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM CENTRE_COUTS_OPERATIONS WHERE idOperations = :idOperations
        ;`,
            {
                idOperations: idOperations,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        if (getInitialData[0].idCommande > 0) {
            await db.query(
                `
                UPDATE COMMANDES SET integreCentreCouts = 0 WHERE idCommande = :idCommande
            ;`,
                {
                    idCommande: getInitialData[0].idCommande,
                },
            );
        }

        await db.query(
            `
            DELETE FROM CENTRE_COUTS_OPERATIONS WHERE idOperations = :idOperations
        ;`,
            {
                idOperations: idOperations,
            },
        );

        await circuitCommandes.calculerTotalCentreDeCouts(getInitialData[0].idCentreDeCout);

        logger.info("Suppression réussie l'opération " + idOperations, { idPersonne: idLogger });
        return true;
    } catch (error) {
        logger.info("Suppression en échec de l'opération " + idOperations, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const commandeDocDelete = async (idLogger, idDocCommande) => {
    try {
        logger.info('Suppression du document de commande ' + idDocCommande, {
            idPersonne: idLogger,
        });

        let getInitialData = await db.query(
            `
            SELECT * FROM DOCUMENTS_COMMANDES WHERE idDocCommande = :idDocCommande
        ;`,
            {
                idDocCommande: idDocCommande,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        if (getInitialData[0].urlFichierDocCommande != null) {
            const { unlink } = require('fs');
            unlink('uploads/commandes/' + getInitialData[0].urlFichierDocCommande, (err) => {
                if (err) {
                    logger.error(err);
                }
            });
        } else {
            logger.warn(
                'Suppression du fichier physique impossible pour le document de commande ' +
                    idDocCommande +
                    ' car URL manquante en DB',
                { idPersonne: idLogger },
            );
        }

        await db.query(
            `
            DELETE FROM DOCUMENTS_COMMANDES WHERE idDocCommande = :idDocCommande
        ;`,
            {
                idDocCommande: idDocCommande,
            },
        );

        logger.info('Suppression réussie du document de commande ' + idDocCommande, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info('Suppression en échec du document de commande ' + idDocCommande, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const commandeItemDelete = async (
    idLogger,
    idCommande,
    idMaterielCatalogue,
    idCommandeMateriel,
) => {
    try {
        logger.info(
            "Suppression de l'entrée commande idCommande: " +
                idCommande +
                ' idMaterielCatalogue:' +
                idMaterielCatalogue,
            { idPersonne: idLogger },
        );
        if (idCommandeMateriel != null && idCommandeMateriel > 0) {
            await db.query(
                `
                DELETE FROM COMMANDES_MATERIEL WHERE idCommandeMateriel = :idCommandeMateriel;
            ;`,
                {
                    idCommandeMateriel: idCommandeMateriel,
                },
            );
        } else {
            if (idMaterielCatalogue == -1) {
                let getInitialData = await db.query(
                    `
                    SELECT * FROM COMMANDES_MATERIEL WHERE idMaterielCatalogue Is Null AND idCommande = :idCommande
                ;`,
                    {
                        idCommande: idCommande,
                    },
                );
                logger.info('Sauvegarde avant suppression', {
                    idPersonne: idLogger,
                    backupBeforeDrop: getInitialData[0],
                });

                await db.query(
                    `
                    DELETE FROM COMMANDES_MATERIEL WHERE idMaterielCatalogue Is Null AND idCommande = :idCommande;
                ;`,
                    {
                        idCommande: idCommande,
                    },
                );
            } else {
                if (idCommande == null) {
                    await db.query(
                        `
                        DELETE FROM COMMANDES_MATERIEL WHERE idMaterielCatalogue = :idMaterielCatalogue;
                    ;`,
                        {
                            idMaterielCatalogue: idMaterielCatalogue,
                        },
                    );
                } else {
                    let getInitialData = await db.query(
                        `
                    SELECT * FROM COMMANDES_MATERIEL WHERE idMaterielCatalogue = :idMaterielCatalogue AND idCommande = :idCommande
                    ;`,
                        {
                            idCommande: idCommande,
                            idMaterielCatalogue: idMaterielCatalogue,
                        },
                    );
                    logger.info('Sauvegarde avant suppression', {
                        idPersonne: idLogger,
                        backupBeforeDrop: getInitialData[0],
                    });

                    await db.query(
                        `
                        DELETE FROM COMMANDES_MATERIEL WHERE idMaterielCatalogue = :idMaterielCatalogue AND idCommande = :idCommande;
                    ;`,
                        {
                            idCommande: idCommande,
                            idMaterielCatalogue: idMaterielCatalogue,
                        },
                    );
                }
            }
        }

        logger.info(
            "Suppression réussie de l'entrée commande idCommande: " +
                idCommande +
                ' idMaterielCatalogue:' +
                idMaterielCatalogue +
                '  idCommandeMateriel:' +
                idCommandeMateriel,
            { idPersonne: idLogger },
        );
        return true;
    } catch (error) {
        logger.info(
            "Suppression en échec de l'entrée commande idCommande: " +
                idCommande +
                ' idMaterielCatalogue:' +
                idMaterielCatalogue +
                '  idCommandeMateriel:' +
                idCommandeMateriel,
            { idPersonne: idLogger },
        );
        logger.error(error);
        return false;
    }
};

const commandesDelete = async (idLogger, idCommande) => {
    try {
        logger.info('Suppression de la commande ' + idCommande, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM COMMANDES WHERE idCommande = :idCommande
        ;`,
            {
                idCommande: idCommande,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        let materielADetacher = await db.query(
            `
            SELECT * FROM COMMANDES_MATERIEL WHERE idCommande = :idCommande
        ;`,
            {
                idCommande: idCommande,
            },
        );
        for (const materiel of materielADetacher) {
            await commandeItemDelete('SYSTEM', null, null, materiel.idCommandeMateriel);
        }

        await db.query(
            `
            DELETE FROM COMMANDES_TIMELINE WHERE idCommande = :idCommande
        ;`,
            {
                idCommande: idCommande,
            },
        );

        let documentsADrop = await db.query(
            `
            SELECT * FROM DOCUMENTS_COMMANDES WHERE idCommande = :idCommande
        ;`,
            {
                idCommande: idCommande,
            },
        );
        for (const document of documentsADrop) {
            await commandeDocDelete('SYSTEM', document.idDocCommande);
        }

        await db.query(
            `
            DELETE FROM COMMANDES_AFFECTEES WHERE idCommande = :idCommande
        ;`,
            {
                idCommande: idCommande,
            },
        );
        await db.query(
            `
            DELETE FROM COMMANDES_OBSERVATEURS WHERE idCommande = :idCommande
        ;`,
            {
                idCommande: idCommande,
            },
        );
        await db.query(
            `
            DELETE FROM COMMANDES_DEMANDEURS WHERE idCommande = :idCommande
        ;`,
            {
                idCommande: idCommande,
            },
        );

        let operationsADrop = await db.query(
            `
            SELECT * FROM CENTRE_COUTS_OPERATIONS WHERE idCommande = :idCommande
        ;`,
            {
                idCommande: idCommande,
            },
        );
        for (const operation of operationsADrop) {
            await centreCoutsOperationsDelete('SYSTEM', operation.idOperations);
        }

        await db.query(
            `
            DELETE FROM COMMANDES WHERE idCommande = :idCommande
        ;`,
            {
                idCommande: idCommande,
            },
        );

        logger.info('Suppression réussie de la commande ' + idCommande, { idPersonne: idLogger });
        return true;
    } catch (error) {
        logger.info('Suppression en échec de la commande ' + idCommande, { idPersonne: idLogger });
        logger.error(error);
        return false;
    }
};

const fournisseursDelete = async (idLogger, idFournisseur) => {
    try {
        logger.info('Suppression du fournisseur ' + idFournisseur, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM FOURNISSEURS WHERE idFournisseur = :idFournisseur
        ;`,
            {
                idFournisseur: idFournisseur,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            UPDATE MATERIEL_SAC SET idFournisseur = Null WHERE idFournisseur = :idFournisseur
        ;`,
            {
                idFournisseur: idFournisseur,
            },
        );
        await db.query(
            `
            UPDATE MATERIEL_ELEMENT SET idFournisseur = Null WHERE idFournisseur = :idFournisseur
        ;`,
            {
                idFournisseur: idFournisseur,
            },
        );
        await db.query(
            `
            UPDATE COMMANDES SET idFournisseur = Null WHERE idFournisseur = :idFournisseur
        ;`,
            {
                idFournisseur: idFournisseur,
            },
        );
        await db.query(
            `
            UPDATE RESERVES_MATERIEL SET idFournisseur = Null WHERE idFournisseur = :idFournisseur
        ;`,
            {
                idFournisseur: idFournisseur,
            },
        );
        await db.query(
            `
            UPDATE TENUES_CATALOGUE SET idFournisseur = Null WHERE idFournisseur = :idFournisseur
        ;`,
            {
                idFournisseur: idFournisseur,
            },
        );
        await db.query(
            `
            UPDATE MATERIEL_CATALOGUE SET idFournisseur = Null WHERE idFournisseur = :idFournisseur
        ;`,
            {
                idFournisseur: idFournisseur,
            },
        );
        await db.query(
            `
            UPDATE VEHICULES_STOCK SET idFournisseur = Null WHERE idFournisseur = :idFournisseur
        ;`,
            {
                idFournisseur: idFournisseur,
            },
        );
        await db.query(
            `
            UPDATE VHF_STOCK SET idFournisseur = Null WHERE idFournisseur = :idFournisseur
        ;`,
            {
                idFournisseur: idFournisseur,
            },
        );

        await db.query(
            `
            DELETE FROM FOURNISSEURS WHERE idFournisseur = :idFournisseur
        ;`,
            {
                idFournisseur: idFournisseur,
            },
        );

        logger.info('Suppression réussie du fournisseur ' + idFournisseur, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info('Suppression en échec du fournisseur ' + idFournisseur, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

module.exports = {
    centreCoutsDelete,
    centreCoutsDocDelete,
    centreCoutsGerantDelete,
    centreCoutsOperationsDelete,
    commandeDocDelete,
    commandeItemDelete,
    commandesDelete,
    fournisseursDelete,
};
