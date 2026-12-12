// Suppressions : véhicules (fiche, documents, relevés, maintenances, désinfections, stock) et paramètres associés
const db = require('../db');
const logger = require('../winstonLogger');

const alerteBenevoleVehiculeDelete = async (idLogger, idAlerte) => {
    try {
        logger.info("Suppression de l'alerte bénévoles sur les véhicules " + idAlerte, {
            idPersonne: idLogger,
        });

        let getInitialData = await db.query(
            `
            SELECT * FROM VEHICULES_ALERTES WHERE idAlerte = :idAlerte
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
            DELETE FROM VEHICULES_ALERTES WHERE idAlerte = :idAlerte
        ;`,
            {
                idAlerte: idAlerte,
            },
        );

        logger.info("Suppression réussie de l'alerte bénévoles sur les véhicules " + idAlerte, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info("Suppression en échec de l'alerte bénévoles sur les véhicules " + idAlerte, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const etatsVehiculesDelete = async (idLogger, idVehiculesEtat) => {
    try {
        logger.info("Suppression de l'état de véhicule " + idVehiculesEtat, {
            idPersonne: idLogger,
        });

        let getInitialData = await db.query(
            `
            SELECT * FROM VEHICULES_ETATS WHERE idVehiculesEtat = :idVehiculesEtat
        ;`,
            {
                idVehiculesEtat: idVehiculesEtat,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            UPDATE VEHICULES SET idVehiculesEtat = Null WHERE idVehiculesEtat = :idVehiculesEtat
        ;`,
            {
                idVehiculesEtat: idVehiculesEtat,
            },
        );

        await db.query(
            `
            DELETE FROM VEHICULES_ETATS WHERE idVehiculesEtat = :idVehiculesEtat
        ;`,
            {
                idVehiculesEtat: idVehiculesEtat,
            },
        );

        logger.info("Suppression réussie de l'état de véhicule " + idVehiculesEtat, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info("Suppression en échec de l'état de véhicule " + idVehiculesEtat, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const vehiculesCarburantsDelete = async (idLogger, idCarburant) => {
    try {
        logger.info('Suppression du carburant ' + idCarburant, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM CARBURANTS WHERE idCarburant = :idCarburant
        ;`,
            {
                idCarburant: idCarburant,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            UPDATE VEHICULES SET idCarburant = Null WHERE idCarburant = :idCarburant
        ;`,
            {
                idCarburant: idCarburant,
            },
        );

        await db.query(
            `
            DELETE FROM CARBURANTS WHERE idCarburant = :idCarburant
        ;`,
            {
                idCarburant: idCarburant,
            },
        );

        logger.info('Suppression réussie du carburant ' + idCarburant, { idPersonne: idLogger });
        return true;
    } catch (error) {
        logger.info('Suppression en échec du carburant ' + idCarburant, { idPersonne: idLogger });
        logger.error(error);
        return false;
    }
};

const vehiculesPneumatiquesDelete = async (idLogger, idPneumatique) => {
    try {
        logger.info('Suppression du type de pneumatique ' + idPneumatique, {
            idPersonne: idLogger,
        });

        let getInitialData = await db.query(
            `
            SELECT * FROM VEHICULES_PNEUMATIQUES WHERE idPneumatique = :idPneumatique
        ;`,
            {
                idPneumatique: idPneumatique,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            UPDATE VEHICULES SET idPneumatiqueAvant = Null WHERE idPneumatiqueAvant = :idPneumatique
        ;`,
            {
                idPneumatique: idPneumatique,
            },
        );
        await db.query(
            `
            UPDATE VEHICULES SET idPneumatiqueArriere = Null WHERE idPneumatiqueArriere = :idPneumatique
        ;`,
            {
                idPneumatique: idPneumatique,
            },
        );

        await db.query(
            `
            DELETE FROM VEHICULES_PNEUMATIQUES WHERE idPneumatique = :idPneumatique
        ;`,
            {
                idPneumatique: idPneumatique,
            },
        );

        logger.info('Suppression réussie du type de pneumatique ' + idPneumatique, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info('Suppression en échec du type de pneumatique ' + idPneumatique, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const vehiculesDelete = async (idLogger, idVehicule) => {
    try {
        logger.info('Suppression du véhicule ' + idVehicule, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM VEHICULES WHERE idVehicule = :idVehicule
        ;`,
            {
                idVehicule: idVehicule,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            UPDATE LOTS_LOTS SET idVehicule = Null WHERE idVehicule = :idVehicule
        ;`,
            {
                idVehicule: idVehicule,
            },
        );

        let documentsToDrop = await db.query(
            `
            SELECT * FROM DOCUMENTS_VEHICULES WHERE idVehicule = :idVehicule
        ;`,
            {
                idVehicule: idVehicule,
            },
        );
        for (const document of documentsToDrop) {
            await vehiculesDocDelete('SYSTEM', document.idDocVehicules);
        }

        let maintenancesToDrop = await db.query(
            `
            SELECT * FROM VEHICULES_MAINTENANCE WHERE idVehicule = :idVehicule
        ;`,
            {
                idVehicule: idVehicule,
            },
        );
        for (const mnt of maintenancesToDrop) {
            await vehiculesMaintenanceDelete('SYSTEM', mnt.idMaintenance);
        }

        let releveKMToDrop = await db.query(
            `
            SELECT * FROM VEHICULES_RELEVES WHERE idVehicule = :idVehicule
        ;`,
            {
                idVehicule: idVehicule,
            },
        );
        for (const releve of releveKMToDrop) {
            await vehiculesReleveDelete('SYSTEM', releve.idReleve);
        }

        let desinfectionsToDrop = await db.query(
            `
            SELECT * FROM VEHICULES_DESINFECTIONS WHERE idVehicule = :idVehicule
        ;`,
            {
                idVehicule: idVehicule,
            },
        );
        for (const desinf of desinfectionsToDrop) {
            await vehiculesDesinfectionsDelete('SYSTEM', desinf.idVehiculesDesinfection);
        }

        await db.query(
            `
            DELETE FROM VEHICULES_DESINFECTIONS_ALERTES WHERE idVehicule = :idVehicule
        ;`,
            {
                idVehicule: idVehicule,
            },
        );

        let healthToDrop = await db.query(
            `
            SELECT * FROM VEHICULES_HEALTH WHERE idVehicule = :idVehicule
        ;`,
            {
                idVehicule: idVehicule,
            },
        );
        for (const health of healthToDrop) {
            await vehiculesHealthDelete('SYSTEM', health.idVehiculeHealth);
        }

        await db.query(
            `
            DELETE FROM VEHICULES_HEALTH_ALERTES WHERE idVehicule = :idVehicule
        ;`,
            {
                idVehicule: idVehicule,
            },
        );

        await db.query(
            `
            DELETE FROM VEHICULES_CHAMPS_CG WHERE idVehicule = :idVehicule
        ;`,
            {
                idVehicule: idVehicule,
            },
        );

        let alertesBenevolesToDop = await db.query(
            `
            SELECT * FROM VEHICULES_ALERTES WHERE idVehicule = :idVehicule
        ;`,
            {
                idVehicule: idVehicule,
            },
        );
        for (const alerte of alertesBenevolesToDop) {
            await alerteBenevoleVehiculeDelete('SYSTEM', alerte.idAlerte);
        }

        await db.query(
            `
            DELETE FROM VEHICULES WHERE idVehicule = :idVehicule
        ;`,
            {
                idVehicule: idVehicule,
            },
        );

        logger.info('Suppression réussie du véhicule ' + idVehicule, { idPersonne: idLogger });
        return true;
    } catch (error) {
        logger.info('Suppression en échec du véhicule ' + idVehicule, { idPersonne: idLogger });
        logger.error(error);
        return false;
    }
};

const vehiculesDesinfectionsDelete = async (idLogger, idVehiculesDesinfection) => {
    try {
        logger.info(
            "Suppression d'une itération de désinfection de véhicule " + idVehiculesDesinfection,
            { idPersonne: idLogger },
        );

        let getInitialData = await db.query(
            `
            SELECT * FROM VEHICULES_DESINFECTIONS WHERE idVehiculesDesinfection = :idVehiculesDesinfection
        ;`,
            {
                idVehiculesDesinfection: idVehiculesDesinfection,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            DELETE FROM VEHICULES_DESINFECTIONS WHERE idVehiculesDesinfection = :idVehiculesDesinfection
        ;`,
            {
                idVehiculesDesinfection: idVehiculesDesinfection,
            },
        );

        logger.info(
            "Suppression réussie d'une itération de désinfection de véhicule " +
                idVehiculesDesinfection,
            { idPersonne: idLogger },
        );
        return true;
    } catch (error) {
        logger.info(
            "Suppression en échec d'une itération de désinfection de véhicule " +
                idVehiculesDesinfection,
            { idPersonne: idLogger },
        );
        logger.error(error);
        return false;
    }
};

const vehiculesDocDelete = async (idLogger, idDocVehicules) => {
    try {
        logger.info('Suppression du document de véhicule ' + idDocVehicules, {
            idPersonne: idLogger,
        });

        let getInitialData = await db.query(
            `
            SELECT * FROM DOCUMENTS_VEHICULES WHERE idDocVehicules = :idDocVehicules
        ;`,
            {
                idDocVehicules: idDocVehicules,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        if (getInitialData[0].urlFichierDocVehicule != null) {
            const { unlink } = require('fs');
            unlink('uploads/vehicules/' + getInitialData[0].urlFichierDocVehicule, (err) => {
                if (err) {
                    logger.error(err);
                }
            });
        } else {
            logger.warn(
                'Suppression du fichier physique impossible pour le document de véhicule ' +
                    idDocVehicules +
                    ' car URL manquante en DB',
                { idPersonne: idLogger },
            );
        }

        await db.query(
            `
            DELETE FROM DOCUMENTS_VEHICULES WHERE idDocVehicules = :idDocVehicules
        ;`,
            {
                idDocVehicules: idDocVehicules,
            },
        );

        logger.info('Suppression réussie du document de véhicule ' + idDocVehicules, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info('Suppression en échec du document de véhicule ' + idDocVehicules, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const vehiculesHealthDelete = async (idLogger, idVehiculeHealth) => {
    try {
        logger.info('Suppression de maintenance régulière de véhicule ' + idVehiculeHealth, {
            idPersonne: idLogger,
        });

        let getInitialData = await db.query(
            `
            SELECT * FROM VEHICULES_HEALTH WHERE idVehiculeHealth = :idVehiculeHealth
        ;`,
            {
                idVehiculeHealth: idVehiculeHealth,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            DELETE FROM VEHICULES_HEALTH_CHECKS WHERE idVehiculeHealth = :idVehiculeHealth
        ;`,
            {
                idVehiculeHealth: idVehiculeHealth,
            },
        );

        await db.query(
            `
            DELETE FROM VEHICULES_HEALTH WHERE idVehiculeHealth = :idVehiculeHealth
        ;`,
            {
                idVehiculeHealth: idVehiculeHealth,
            },
        );

        logger.info(
            'Suppression réussie de maintenance régulière de véhicule ' + idVehiculeHealth,
            { idPersonne: idLogger },
        );
        return true;
    } catch (error) {
        logger.info(
            'Suppression en échec de maintenance régulière de véhicule ' + idVehiculeHealth,
            { idPersonne: idLogger },
        );
        logger.error(error);
        return false;
    }
};

const vehiculesMaintenanceDelete = async (idLogger, idMaintenance) => {
    try {
        logger.info("Suppression d'une maintenance " + idMaintenance, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM VEHICULES_MAINTENANCE WHERE idMaintenance = :idMaintenance
        ;`,
            {
                idMaintenance: idMaintenance,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            DELETE FROM VEHICULES_MAINTENANCE WHERE idMaintenance = :idMaintenance
        ;`,
            {
                idMaintenance: idMaintenance,
            },
        );

        logger.info("Suppression réussie d'une maintenance " + idMaintenance, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info("Suppression en échec d'une maintenance " + idMaintenance, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const vehiculesReleveDelete = async (idLogger, idReleve) => {
    try {
        logger.info("Suppression d'un relevé kilométrique " + idReleve, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM VEHICULES_RELEVES WHERE idReleve = :idReleve
        ;`,
            {
                idReleve: idReleve,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            DELETE FROM VEHICULES_RELEVES WHERE idReleve = :idReleve
        ;`,
            {
                idReleve: idReleve,
            },
        );

        logger.info("Suppression réussie d'un relevé kilométrique " + idReleve, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info("Suppression en échec d'un relevé kilométrique " + idReleve, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const vehiculesTypesDelete = async (idLogger, idVehiculesType) => {
    try {
        logger.info('Suppression du type de véhicule ' + idVehiculesType, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM VEHICULES_TYPES WHERE idVehiculesType = :idVehiculesType
        ;`,
            {
                idVehiculesType: idVehiculesType,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            UPDATE VEHICULES SET idVehiculesType = Null WHERE idVehiculesType = :idVehiculesType
        ;`,
            {
                idVehiculesType: idVehiculesType,
            },
        );

        await db.query(
            `
            DELETE FROM VEHICULES_TYPES WHERE idVehiculesType = :idVehiculesType
        ;`,
            {
                idVehiculesType: idVehiculesType,
            },
        );

        logger.info('Suppression réussie du type de véhicule ' + idVehiculesType, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info('Suppression en échec du type de véhicule ' + idVehiculesType, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const vehiculesTypesDesinfectionsDelete = async (idLogger, idVehiculesDesinfectionsType) => {
    try {
        logger.info('Suppression du type de désinfection ' + idVehiculesDesinfectionsType, {
            idPersonne: idLogger,
        });

        let getInitialData = await db.query(
            `
            SELECT * FROM VEHICULES_DESINFECTIONS_TYPES WHERE idVehiculesDesinfectionsType = :idVehiculesDesinfectionsType
        ;`,
            {
                idVehiculesDesinfectionsType: idVehiculesDesinfectionsType,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        let desinfectionsADelete = await db.query(
            `
            SELECT * FROM VEHICULES_DESINFECTIONS WHERE idVehiculesDesinfectionsType = :idVehiculesDesinfectionsType
        ;`,
            {
                idVehiculesDesinfectionsType: idVehiculesDesinfectionsType,
            },
        );
        for (const desinf of desinfectionsADelete) {
            await vehiculesDesinfectionsDelete('SYSTEM', desinf.idVehiculesDesinfection);
        }

        await db.query(
            `
            DELETE FROM VEHICULES_DESINFECTIONS_ALERTES WHERE idVehiculesDesinfectionsType = :idVehiculesDesinfectionsType
        ;`,
            {
                idVehiculesDesinfectionsType: idVehiculesDesinfectionsType,
            },
        );

        await db.query(
            `
            DELETE FROM VEHICULES_DESINFECTIONS_TYPES WHERE idVehiculesDesinfectionsType = :idVehiculesDesinfectionsType
        ;`,
            {
                idVehiculesDesinfectionsType: idVehiculesDesinfectionsType,
            },
        );

        logger.info('Suppression réussie du type de désinfection ' + idVehiculesDesinfectionsType, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info(
            'Suppression en échec du type de désinfection ' + idVehiculesDesinfectionsType,
            { idPersonne: idLogger },
        );
        logger.error(error);
        return false;
    }
};

const vehiculesTypesMaintenanceReguliereDelete = async (idLogger, idHealthType) => {
    try {
        logger.info('Suppression du type de maintenance régulière ' + idHealthType, {
            idPersonne: idLogger,
        });

        let getInitialData = await db.query(
            `
            SELECT * FROM VEHICULES_HEALTH_TYPES WHERE idHealthType = :idHealthType
        ;`,
            {
                idHealthType: idHealthType,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        let healthCheckToDrop = await db.query(
            `
            SELECT * FROM VEHICULES_HEALTH_CHECKS WHERE idHealthType = :idHealthType
        ;`,
            {
                idHealthType: idHealthType,
            },
        );
        for (const health of healthCheckToDrop) {
            await vehiculesHealthDelete('SYSTEM', health.idVehiculeHealth);
        }

        await db.query(
            `
            DELETE FROM VEHICULES_HEALTH_ALERTES WHERE idHealthType = :idHealthType
        ;`,
            {
                idHealthType: idHealthType,
            },
        );

        await db.query(
            `
            DELETE FROM VEHICULES_HEALTH_TYPES WHERE idHealthType = :idHealthType
        ;`,
            {
                idHealthType: idHealthType,
            },
        );

        logger.info('Suppression réussie du type de maintenance régulière ' + idHealthType, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info('Suppression en échec du type de maintenance régulière ' + idHealthType, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const vehiculesTypesMaintenancesPonctuellesDelete = async (idLogger, idTypeMaintenance) => {
    try {
        logger.info('Suppression du type de maintenance ponctuelle ' + idTypeMaintenance, {
            idPersonne: idLogger,
        });

        let getInitialData = await db.query(
            `
            SELECT * FROM VEHICULES_MAINTENANCE_TYPES WHERE idTypeMaintenance = :idTypeMaintenance
        ;`,
            {
                idTypeMaintenance: idTypeMaintenance,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            UPDATE VEHICULES_MAINTENANCE SET idTypeMaintenance = null WHERE idTypeMaintenance = :idTypeMaintenance
        ;`,
            {
                idTypeMaintenance: idTypeMaintenance,
            },
        );

        await db.query(
            `
            DELETE FROM VEHICULES_MAINTENANCE_TYPES WHERE idTypeMaintenance = :idTypeMaintenance
        ;`,
            {
                idTypeMaintenance: idTypeMaintenance,
            },
        );

        logger.info('Suppression réussie du type de maintenance ponctuelle ' + idTypeMaintenance, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info('Suppression en échec du type de maintenance ponctuelle ' + idTypeMaintenance, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const vehiculesDetailCGDelete = async (idLogger, idVehiculeChampCG) => {
    try {
        logger.info("Suppression d'un champ carte grise " + idVehiculeChampCG, {
            idPersonne: idLogger,
        });

        let getInitialData = await db.query(
            `
            SELECT * FROM VEHICULES_CHAMPS_CG WHERE idVehiculeChampCG = :idVehiculeChampCG
        ;`,
            {
                idVehiculeChampCG: idVehiculeChampCG,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            DELETE FROM VEHICULES_CHAMPS_CG WHERE idVehiculeChampCG = :idVehiculeChampCG
        ;`,
            {
                idVehiculeChampCG: idVehiculeChampCG,
            },
        );

        logger.info("Suppression réussie d'un champ carte grise " + idVehiculeChampCG, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info("Suppression en échec d'un champ carte grise " + idVehiculeChampCG, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const vehiculesStockDelete = async (idLogger, idVehiculesStock) => {
    try {
        logger.info("Suppression d'un élément de stock véhicules " + idVehiculesStock, {
            idPersonne: idLogger,
        });

        let getInitialData = await db.query(
            `
            SELECT * FROM VEHICULES_STOCK WHERE idVehiculesStock = :idVehiculesStock
        ;`,
            {
                idVehiculesStock: idVehiculesStock,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            DELETE FROM VEHICULES_STOCK WHERE idVehiculesStock = :idVehiculesStock
        ;`,
            {
                idVehiculesStock: idVehiculesStock,
            },
        );

        logger.info("Suppression réussie d'un élément de stock véhicules " + idVehiculesStock, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info("Suppression en échec d'un élément de stock véhicules " + idVehiculesStock, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

module.exports = {
    etatsVehiculesDelete,
    vehiculesCarburantsDelete,
    vehiculesPneumatiquesDelete,
    vehiculesDelete,
    vehiculesDesinfectionsDelete,
    vehiculesDocDelete,
    vehiculesHealthDelete,
    vehiculesMaintenanceDelete,
    vehiculesReleveDelete,
    vehiculesTypesDelete,
    vehiculesTypesDesinfectionsDelete,
    vehiculesTypesMaintenanceReguliereDelete,
    vehiculesTypesMaintenancesPonctuellesDelete,
    vehiculesDetailCGDelete,
    vehiculesStockDelete,
};
