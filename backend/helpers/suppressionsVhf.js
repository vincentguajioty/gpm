// Suppressions : transmissions VHF (canaux, plans, équipements, accessoires, stock) et paramètres associés
const db = require('../db');
const logger = require('../winstonLogger');

const alerteBenevoleVHFDelete = async (idLogger, idAlerte) => {
    try {
        logger.info("Suppression de l'alerte bénévoles sur les transmissions " + idAlerte, {
            idPersonne: idLogger,
        });

        let getInitialData = await db.query(
            `
            SELECT * FROM VHF_ALERTES WHERE idAlerte = :idAlerte
        ;`,
            {
                idAlerte: idAlerte,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            DELETE FROM VHF_ALERTES WHERE idAlerte = :idAlerte
        ;`,
            {
                idAlerte: idAlerte,
            },
        );

        logger.info("Suppression réussie de l'alerte bénévoles sur les transmissions " + idAlerte, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info(
            "Suppression en échec de l'alerte bénévoles sur les transmissions " + idAlerte,
            { idPersonne: idLogger },
        );
        logger.error(error);
        return false;
    }
};

const vhfCanauxDelete = async (idLogger, idVhfCanal) => {
    try {
        logger.info('Suppression de canal du fréquence VHF ' + idVhfCanal, {
            idPersonne: idLogger,
        });

        let getInitialData = await db.query(
            `
            SELECT * FROM VHF_CANAL WHERE idVhfCanal = :idVhfCanal
        ;`,
            {
                idVhfCanal: idVhfCanal,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        let documentsToDrop = await db.query(
            `
            SELECT * FROM DOCUMENTS_CANAL_VHF WHERE idVhfCanal = :idVhfCanal
        ;`,
            {
                idVhfCanal: idVhfCanal,
            },
        );
        for (const document of documentsToDrop) {
            await vhfCanauxDocDelete('SYSTEM', document.idDocCanalVHF);
        }

        let associations = await db.query(
            `
            SELECT * FROM VHF_PLAN_CANAL WHERE idVhfCanal = :idVhfCanal
        ;`,
            {
                idVhfCanal: idVhfCanal,
            },
        );
        for (const assoc of associations) {
            await vhfPlansCanauxDelete('SYSTEM', assoc.idVhfPlan, idVhfCanal);
        }

        await db.query(
            `
            DELETE FROM VHF_CANAL WHERE idVhfCanal = :idVhfCanal
        ;`,
            {
                idVhfCanal: idVhfCanal,
            },
        );

        logger.info('Suppression réussie du canal de fréquence VHF ' + idVhfCanal, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info('Suppression en échec du canal de fréquence VHF ' + idVhfCanal, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const vhfCanauxDocDelete = async (idLogger, idDocCanalVHF) => {
    try {
        logger.info('Suppression du document de canal VHF ' + idDocCanalVHF, {
            idPersonne: idLogger,
        });

        let getInitialData = await db.query(
            `
            SELECT * FROM DOCUMENTS_CANAL_VHF WHERE idDocCanalVHF = :idDocCanalVHF
        ;`,
            {
                idDocCanalVHF: idDocCanalVHF,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        if (getInitialData[0].urlFichierDocCanalVHF != null) {
            const { unlink } = require('fs');
            unlink('uploads/vhfCanaux/' + getInitialData[0].urlFichierDocCanalVHF, (err) => {
                if (err) {
                    logger.error(err);
                }
            });
        } else {
            logger.warn(
                'Suppression du fichier physique impossible pour le document de canal VHF ' +
                    idDocCanalVHF +
                    ' car URL manquante en DB',
                { idPersonne: idLogger },
            );
        }

        await db.query(
            `
            DELETE FROM DOCUMENTS_CANAL_VHF WHERE idDocCanalVHF = :idDocCanalVHF
        ;`,
            {
                idDocCanalVHF: idDocCanalVHF,
            },
        );

        logger.info('Suppression réussie du document de canal VHF ' + idDocCanalVHF, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info('Suppression en échec du document de canal VHF ' + idDocCanalVHF, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const vhfEquipementsAccessoiresDelete = async (idLogger, idVhfAccessoire) => {
    try {
        logger.info("Suppression de l'accessoire VHF " + idVhfAccessoire, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM VHF_ACCESSOIRES WHERE idVhfAccessoire = :idVhfAccessoire
        ;`,
            {
                idVhfAccessoire: idVhfAccessoire,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            DELETE FROM VHF_ACCESSOIRES WHERE idVhfAccessoire = :idVhfAccessoire
        ;`,
            {
                idVhfAccessoire: idVhfAccessoire,
            },
        );

        logger.info("Suppression réussie de l'accessoire VHF " + idVhfAccessoire, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info("Suppression en échec de l'accessoire VHF " + idVhfAccessoire, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const vhfEquipementsDelete = async (idLogger, idVhfEquipement) => {
    try {
        logger.info("Suppression de l'accessoire VHF " + idVhfEquipement, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM VHF_EQUIPEMENTS WHERE idVhfEquipement = :idVhfEquipement
        ;`,
            {
                idVhfEquipement: idVhfEquipement,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        let documentsToDrop = await db.query(
            `
            SELECT * FROM DOCUMENTS_VHF WHERE idVhfEquipement = :idVhfEquipement
        ;`,
            {
                idVhfEquipement: idVhfEquipement,
            },
        );
        for (const document of documentsToDrop) {
            await vhfEquipementsDocDelete('SYSTEM', document.idDocVHF);
        }

        let accessoiresToDelete = await db.query(
            `
            SELECT * FROM VHF_ACCESSOIRES WHERE idVhfEquipement = :idVhfEquipement
        ;`,
            {
                idVhfEquipement: idVhfEquipement,
            },
        );
        for (const accessoire of accessoiresToDelete) {
            await vhfEquipementsAccessoiresDelete('SYSTEM', accessoire.idVhfAccessoire);
        }

        let alertesADrop = await db.query(
            `
            SELECT * FROM VHF_ALERTES WHERE idVhfEquipement = :idVhfEquipement
        ;`,
            {
                idVhfEquipement: idVhfEquipement,
            },
        );
        for (const alerte of alertesADrop) {
            await alerteBenevoleVHFDelete('SYSTEM', alerte.idAlerte);
        }

        await db.query(
            `
            DELETE FROM VHF_EQUIPEMENTS WHERE idVhfEquipement = :idVhfEquipement
        ;`,
            {
                idVhfEquipement: idVhfEquipement,
            },
        );

        logger.info("Suppression réussie de l'accessoire VHF " + idVhfEquipement, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info("Suppression en échec de l'accessoire VHF " + idVhfEquipement, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const vhfEquipementsDocDelete = async (idLogger, idDocVHF) => {
    try {
        logger.info("Suppression du document d'équipement VHF " + idDocVHF, {
            idPersonne: idLogger,
        });

        let getInitialData = await db.query(
            `
            SELECT * FROM DOCUMENTS_VHF WHERE idDocVHF = :idDocVHF
        ;`,
            {
                idDocVHF: idDocVHF,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        if (getInitialData[0].urlFichierDocVHF != null) {
            const { unlink } = require('fs');
            unlink('uploads/vhfEquipements/' + getInitialData[0].urlFichierDocVHF, (err) => {
                if (err) {
                    logger.error(err);
                }
            });
        } else {
            logger.warn(
                "Suppression du fichier physique impossible pour le document d'équipement VHF " +
                    idDocVHF +
                    ' car URL manquante en DB',
                { idPersonne: idLogger },
            );
        }

        await db.query(
            `
            DELETE FROM DOCUMENTS_VHF WHERE idDocVHF = :idDocVHF
        ;`,
            {
                idDocVHF: idDocVHF,
            },
        );

        logger.info("Suppression réussie du document d'équipement VHF " + idDocVHF, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info("Suppression en échec du document d'équipement VHF " + idDocVHF, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const vhfPlansCanauxDelete = async (idLogger, idVhfPlan, idVhfCanal) => {
    try {
        logger.info(
            "Suppression de l'association du plan " + idVhfPlan + ' au canal ' + idVhfCanal,
            { idPersonne: idLogger },
        );

        let getInitialData = await db.query(
            `
            SELECT * FROM VHF_PLAN_CANAL WHERE idVhfPlan = :idVhfPlan AND idVhfCanal = :idVhfCanal
        ;`,
            {
                idVhfPlan: idVhfPlan,
                idVhfCanal: idVhfCanal,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            DELETE FROM VHF_PLAN_CANAL WHERE idVhfPlan = :idVhfPlan AND idVhfCanal = :idVhfCanal
        ;`,
            {
                idVhfPlan: idVhfPlan,
                idVhfCanal: idVhfCanal,
            },
        );

        logger.info(
            "Suppression réussie de l'association du plan " + idVhfPlan + ' au canal ' + idVhfCanal,
            { idPersonne: idLogger },
        );
        return true;
    } catch (error) {
        logger.info(
            "Suppression en échec de l'association du plan " +
                idVhfPlan +
                ' au canal ' +
                idVhfCanal,
            { idPersonne: idLogger },
        );
        logger.error(error);
        return false;
    }
};

const vhfPlansDelete = async (idLogger, idVhfPlan) => {
    try {
        logger.info('Suppression du plan de fréquence ' + idVhfPlan, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM VHF_PLAN WHERE idVhfPlan = :idVhfPlan
        ;`,
            {
                idVhfPlan: idVhfPlan,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        let documentsToDrop = await db.query(
            `
            SELECT * FROM DOCUMENTS_PLAN_VHF WHERE idVhfPlan = :idVhfPlan
        ;`,
            {
                idVhfPlan: idVhfPlan,
            },
        );
        for (const document of documentsToDrop) {
            await vhfPlansDocDelete('SYSTEM', document.idDocPlanVHF);
        }

        let associations = await db.query(
            `
            SELECT * FROM VHF_PLAN_CANAL WHERE idVhfPlan = :idVhfPlan
        ;`,
            {
                idVhfPlan: idVhfPlan,
            },
        );
        for (const assoc of associations) {
            await vhfPlansCanauxDelete('SYSTEM', idVhfPlan, assoc.idVhfCanal);
        }

        await db.query(
            `
            UPDATE VHF_EQUIPEMENTS SET idVhfPlan = Null WHERE idVhfPlan = :idVhfPlan
        ;`,
            {
                idVhfPlan: idVhfPlan,
            },
        );

        await db.query(
            `
            DELETE FROM VHF_PLAN WHERE idVhfPlan = :idVhfPlan
        ;`,
            {
                idVhfPlan: idVhfPlan,
            },
        );

        logger.info('Suppression réussie du plan de fréquence ' + idVhfPlan, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info('Suppression en échec du plan de fréquence ' + idVhfPlan, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const vhfPlansDocDelete = async (idLogger, idDocPlanVHF) => {
    try {
        logger.info('Suppression du document de plans ' + idDocPlanVHF, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM DOCUMENTS_PLAN_VHF WHERE idDocPlanVHF = :idDocPlanVHF
        ;`,
            {
                idDocPlanVHF: idDocPlanVHF,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        if (getInitialData[0].urlFichierDocPlanVHF != null) {
            const { unlink } = require('fs');
            unlink('uploads/vhfPlans/' + getInitialData[0].urlFichierDocPlanVHF, (err) => {
                if (err) {
                    logger.error(err);
                }
            });
        } else {
            logger.warn(
                'Suppression du fichier physique impossible pour le document de plans ' +
                    idDocPlanVHF +
                    ' car URL manquante en DB',
                { idPersonne: idLogger },
            );
        }

        await db.query(
            `
            DELETE FROM DOCUMENTS_PLAN_VHF WHERE idDocPlanVHF = :idDocPlanVHF
        ;`,
            {
                idDocPlanVHF: idDocPlanVHF,
            },
        );

        logger.info('Suppression réussie du document de plans ' + idDocPlanVHF, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info('Suppression en échec du document de plans ' + idDocPlanVHF, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const vhfTypesAccessoiresDelete = async (idLogger, idVhfAccessoireType) => {
    try {
        logger.info("Suppression du type d'accessoire VHF " + idVhfAccessoireType, {
            idPersonne: idLogger,
        });

        let getInitialData = await db.query(
            `
            SELECT * FROM VHF_ACCESSOIRES_TYPES WHERE idVhfAccessoireType = :idVhfAccessoireType
        ;`,
            {
                idVhfAccessoireType: idVhfAccessoireType,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            UPDATE VHF_ACCESSOIRES SET idVhfAccessoireType = Null WHERE idVhfAccessoireType = :idVhfAccessoireType
        ;`,
            {
                idVhfAccessoireType: idVhfAccessoireType,
            },
        );

        await db.query(
            `
            DELETE FROM VHF_ACCESSOIRES_TYPES WHERE idVhfAccessoireType = :idVhfAccessoireType
        ;`,
            {
                idVhfAccessoireType: idVhfAccessoireType,
            },
        );

        logger.info("Suppression réussie du type d'accessoire VHF " + idVhfAccessoireType, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info("Suppression en échec du type d'accessoire VHF " + idVhfAccessoireType, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const vhfEtatsDelete = async (idLogger, idVhfEtat) => {
    try {
        logger.info("Suppression de l'état d'équipement VHF " + idVhfEtat, {
            idPersonne: idLogger,
        });

        let getInitialData = await db.query(
            `
            SELECT * FROM VHF_ETATS WHERE idVhfEtat = :idVhfEtat
        ;`,
            {
                idVhfEtat: idVhfEtat,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            UPDATE VHF_EQUIPEMENTS SET idVhfEtat = Null WHERE idVhfEtat = :idVhfEtat
        ;`,
            {
                idVhfEtat: idVhfEtat,
            },
        );

        await db.query(
            `
            DELETE FROM VHF_ETATS WHERE idVhfEtat = :idVhfEtat
        ;`,
            {
                idVhfEtat: idVhfEtat,
            },
        );

        logger.info("Suppression réussie de l'état d'équipement VHF " + idVhfEtat, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info("Suppression en échec de l'état d'équipement VHF " + idVhfEtat, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const vhfTechnologiesDelete = async (idLogger, idVhfTechno) => {
    try {
        logger.info('Suppression de la technologie VHF ' + idVhfTechno, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM VHF_TECHNOLOGIES WHERE idVhfTechno = :idVhfTechno
        ;`,
            {
                idVhfTechno: idVhfTechno,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            UPDATE VHF_EQUIPEMENTS SET idVhfTechno = Null WHERE idVhfTechno = :idVhfTechno
        ;`,
            {
                idVhfTechno: idVhfTechno,
            },
        );

        await db.query(
            `
            UPDATE VHF_CANAL SET idVhfTechno = Null WHERE idVhfTechno = :idVhfTechno
        ;`,
            {
                idVhfTechno: idVhfTechno,
            },
        );

        await db.query(
            `
            DELETE FROM VHF_TECHNOLOGIES WHERE idVhfTechno = :idVhfTechno
        ;`,
            {
                idVhfTechno: idVhfTechno,
            },
        );

        logger.info('Suppression réussie de la technologie VHF ' + idVhfTechno, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info('Suppression en échec de la technologie VHF ' + idVhfTechno, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const vhfTypesEquipementsDelete = async (idLogger, idVhfType) => {
    try {
        logger.info("Suppression du type d'equipements VHF " + idVhfType, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM VHF_TYPES_EQUIPEMENTS WHERE idVhfType = :idVhfType
        ;`,
            {
                idVhfType: idVhfType,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            UPDATE VHF_EQUIPEMENTS SET idVhfType = Null WHERE idVhfType = :idVhfType
        ;`,
            {
                idVhfType: idVhfType,
            },
        );

        await db.query(
            `
            DELETE FROM VHF_TYPES_EQUIPEMENTS WHERE idVhfType = :idVhfType
        ;`,
            {
                idVhfType: idVhfType,
            },
        );

        logger.info("Suppression réussie du type d'equipements VHF " + idVhfType, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info("Suppression en échec du type d'equipements VHF " + idVhfType, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const vhfStockDelete = async (idLogger, idVhfStock) => {
    try {
        logger.info("Suppression d'un élément de stock vhf " + idVhfStock, {
            idPersonne: idLogger,
        });

        let getInitialData = await db.query(
            `
            SELECT * FROM VHF_STOCK WHERE idVhfStock = :idVhfStock
        ;`,
            {
                idVhfStock: idVhfStock,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            DELETE FROM VHF_STOCK WHERE idVhfStock = :idVhfStock
        ;`,
            {
                idVhfStock: idVhfStock,
            },
        );

        logger.info("Suppression réussie d'un élément de stock vhf " + idVhfStock, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info("Suppression en échec d'un élément de stock vhf " + idVhfStock, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

module.exports = {
    vhfCanauxDelete,
    vhfCanauxDocDelete,
    vhfEquipementsAccessoiresDelete,
    vhfEquipementsDelete,
    vhfEquipementsDocDelete,
    vhfPlansDelete,
    vhfPlansDocDelete,
    vhfTypesAccessoiresDelete,
    vhfEtatsDelete,
    vhfTechnologiesDelete,
    vhfTypesEquipementsDelete,
    vhfStockDelete,
};
