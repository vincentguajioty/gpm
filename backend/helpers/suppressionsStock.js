// Suppressions : matériel opérationnel (catalogue, lots, sacs, emplacements, matériels, consommations), réserves,
// tenues, référentiels et paramètres associés
const db = require('../db');
const logger = require('../winstonLogger');
const conformite = require('./conformite');
const { vehiculesStockDelete } = require('./suppressionsVehicules');
const { vhfStockDelete } = require('./suppressionsVhf');
const { commandeItemDelete } = require('./suppressionsCommandes');

const alerteBenevoleLotDelete = async (idLogger, idAlerte) => {
    try {
        logger.info("Suppression de l'alerte bénévoles sur les lots " + idAlerte, {
            idPersonne: idLogger,
        });

        let getInitialData = await db.query(
            `
            SELECT * FROM LOTS_ALERTES WHERE idAlerte = :idAlerte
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
            DELETE FROM LOTS_ALERTES WHERE idAlerte = :idAlerte
        ;`,
            {
                idAlerte: idAlerte,
            },
        );

        logger.info("Suppression réussie de l'alerte bénévoles sur les lots " + idAlerte, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info("Suppression en échec de l'alerte bénévoles sur les lots " + idAlerte, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const catalogueDelete = async (idLogger, idMaterielCatalogue) => {
    try {
        logger.info("Suppression de l'entrée du catalogue matériel " + idMaterielCatalogue, {
            idPersonne: idLogger,
        });

        let getInitialData = await db.query(
            `
            SELECT * FROM MATERIEL_CATALOGUE WHERE idMaterielCatalogue = :idMaterielCatalogue
        ;`,
            {
                idMaterielCatalogue: idMaterielCatalogue,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await commandeItemDelete('SYSTEM', null, idMaterielCatalogue, null);

        let materielADelete = await db.query(
            `
            SELECT * FROM MATERIEL_ELEMENT WHERE idMaterielCatalogue = :idMaterielCatalogue
        ;`,
            {
                idMaterielCatalogue: idMaterielCatalogue,
            },
        );
        for (const matos of materielADelete) {
            await materielsDelete('SYSTEM', matos.idElement);
        }

        await db.query(
            `
            DELETE FROM REFERENTIELS WHERE idMaterielCatalogue = :idMaterielCatalogue
        ;`,
            {
                idMaterielCatalogue: idMaterielCatalogue,
            },
        );

        await db.query(
            `
            DELETE FROM INVENTAIRES_CONTENUS WHERE idMaterielCatalogue = :idMaterielCatalogue
        ;`,
            {
                idMaterielCatalogue: idMaterielCatalogue,
            },
        );

        await db.query(
            `
            DELETE FROM RESERVES_INVENTAIRES_CONTENUS WHERE idMaterielCatalogue = :idMaterielCatalogue
        ;`,
            {
                idMaterielCatalogue: idMaterielCatalogue,
            },
        );

        let reserveADelete = await db.query(
            `
            SELECT * FROM RESERVES_MATERIEL WHERE idMaterielCatalogue = :idMaterielCatalogue
        ;`,
            {
                idMaterielCatalogue: idMaterielCatalogue,
            },
        );
        for (const matos of reserveADelete) {
            await reserveMaterielDelete('SYSTEM', matos.idReserveElement);
        }

        let codeBarreADelete = await db.query(
            `
            SELECT * FROM CODES_BARRE WHERE idMaterielCatalogue = :idMaterielCatalogue
        ;`,
            {
                idMaterielCatalogue: idMaterielCatalogue,
            },
        );
        for (const matos of codeBarreADelete) {
            await codesBarreDelete('SYSTEM', matos.idCode);
        }

        await db.query(
            `
            DELETE FROM LOTS_CONSOMMATION_MATERIEL WHERE idMaterielCatalogue = :idMaterielCatalogue
        ;`,
            {
                idMaterielCatalogue: idMaterielCatalogue,
            },
        );

        let affectationsTenuesADelete = await db.query(
            `
            SELECT * FROM TENUES_AFFECTATION WHERE idMaterielCatalogue = :idMaterielCatalogue
        ;`,
            {
                idMaterielCatalogue: idMaterielCatalogue,
            },
        );
        for (const matos of affectationsTenuesADelete) {
            await tenuesAffectationsDelete('SYSTEM', matos.idTenue, false);
        }

        let catalogueTenuesADelete = await db.query(
            `
            SELECT * FROM TENUES_CATALOGUE WHERE idMaterielCatalogue = :idMaterielCatalogue
        ;`,
            {
                idMaterielCatalogue: idMaterielCatalogue,
            },
        );
        for (const matos of catalogueTenuesADelete) {
            await tenuesCatalogueDelete('SYSTEM', matos.idCatalogueTenue);
        }

        let stockVehiculesADelete = await db.query(
            `
            SELECT * FROM VEHICULES_STOCK WHERE idMaterielCatalogue = :idMaterielCatalogue
        ;`,
            {
                idMaterielCatalogue: idMaterielCatalogue,
            },
        );
        for (const matos of stockVehiculesADelete) {
            await vehiculesStockDelete('SYSTEM', matos.idVehiculesStock);
        }

        let stockVhfADelete = await db.query(
            `
            SELECT * FROM VHF_STOCK WHERE idMaterielCatalogue = :idMaterielCatalogue
        ;`,
            {
                idMaterielCatalogue: idMaterielCatalogue,
            },
        );
        for (const matos of stockVhfADelete) {
            await vhfStockDelete('SYSTEM', matos.idVhfStock);
        }

        await db.query(
            `
            DELETE FROM MATERIEL_CATALOGUE WHERE idMaterielCatalogue = :idMaterielCatalogue
        ;`,
            {
                idMaterielCatalogue: idMaterielCatalogue,
            },
        );

        logger.info(
            "Suppression réussie de l'entrée du catalogue matériel " + idMaterielCatalogue,
            { idPersonne: idLogger },
        );
        return true;
    } catch (error) {
        logger.info(
            "Suppression en échec de l'entrée du catalogue matériel " + idMaterielCatalogue,
            { idPersonne: idLogger },
        );
        logger.error(error);
        return false;
    }
};

const categoriesDelete = async (idLogger, idCategorie) => {
    try {
        logger.info('Suppression de la catégorie ' + idCategorie, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM MATERIEL_CATEGORIES WHERE idCategorie = :idCategorie
        ;`,
            {
                idCategorie: idCategorie,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            UPDATE MATERIEL_CATALOGUE SET idCategorie = Null WHERE idCategorie = :idCategorie
        ;`,
            {
                idCategorie: idCategorie,
            },
        );

        await db.query(
            `
            DELETE FROM MATERIEL_CATEGORIES WHERE idCategorie = :idCategorie
        ;`,
            {
                idCategorie: idCategorie,
            },
        );

        logger.info('Suppression réussie de la catégorie ' + idCategorie, { idPersonne: idLogger });
        return true;
    } catch (error) {
        logger.info('Suppression en échec de la catégorie ' + idCategorie, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const cautionsDelete = async (idLogger, idCaution) => {
    try {
        logger.info('Suppression de la caution ' + idCaution, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM CAUTIONS WHERE idCaution = :idCaution
        ;`,
            {
                idCaution: idCaution,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            DELETE FROM CAUTIONS WHERE idCaution = :idCaution
        ;`,
            {
                idCaution: idCaution,
            },
        );

        logger.info('Suppression réussie de la caution ' + idCaution, { idPersonne: idLogger });
        return true;
    } catch (error) {
        logger.info('Suppression en échec de la caution ' + idCaution, { idPersonne: idLogger });
        logger.error(error);
        return false;
    }
};

const codesBarreDelete = async (idLogger, idCode) => {
    try {
        logger.info('Suppression du code barre ' + idCode, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM CODES_BARRE WHERE idCode = :idCode
        ;`,
            {
                idCode: idCode,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            DELETE FROM CODES_BARRE WHERE idCode = :idCode
        ;`,
            {
                idCode: idCode,
            },
        );

        logger.info('Suppression réussie du code barre ' + idCode, { idPersonne: idLogger });
        return true;
    } catch (error) {
        logger.info('Suppression en échec du code barre ' + idCode, { idPersonne: idLogger });
        logger.error(error);
        return false;
    }
};

const emplacementsDelete = async (idLogger, idEmplacement) => {
    try {
        logger.info("Suppression de l'emplacement " + idEmplacement, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM MATERIEL_EMPLACEMENT WHERE idEmplacement = :idEmplacement
        ;`,
            {
                idEmplacement: idEmplacement,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            UPDATE MATERIEL_ELEMENT SET idEmplacement = Null WHERE idEmplacement = :idEmplacement
        ;`,
            {
                idEmplacement: idEmplacement,
            },
        );

        await db.query(
            `
            DELETE FROM MATERIEL_EMPLACEMENT WHERE idEmplacement = :idEmplacement
        ;`,
            {
                idEmplacement: idEmplacement,
            },
        );

        logger.info("Suppression réussie de l'emplacement " + idEmplacement, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info("Suppression en échec de l'emplacement " + idEmplacement, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const etatsLotsDelete = async (idLogger, idLotsEtat) => {
    try {
        logger.info("Suppression de l'état de lot " + idLotsEtat, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM LOTS_ETATS WHERE idLotsEtat = :idLotsEtat
        ;`,
            {
                idLotsEtat: idLotsEtat,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            UPDATE LOTS_LOTS SET idLotsEtat = Null WHERE idLotsEtat = :idLotsEtat
        ;`,
            {
                idLotsEtat: idLotsEtat,
            },
        );

        await db.query(
            `
            DELETE FROM LOTS_ETATS WHERE idLotsEtat = :idLotsEtat
        ;`,
            {
                idLotsEtat: idLotsEtat,
            },
        );

        logger.info("Suppression réussie de l'état de lot " + idLotsEtat, { idPersonne: idLogger });
        return true;
    } catch (error) {
        logger.info("Suppression en échec de l'état de lot " + idLotsEtat, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const etatsMaterielsDelete = async (idLogger, idMaterielsEtat) => {
    try {
        logger.info("Suppression de l'état matériel " + idMaterielsEtat, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM MATERIEL_ETATS WHERE idMaterielsEtat = :idMaterielsEtat
        ;`,
            {
                idMaterielsEtat: idMaterielsEtat,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            UPDATE MATERIEL_ELEMENT SET idMaterielsEtat = Null WHERE idMaterielsEtat = :idMaterielsEtat
        ;`,
            {
                idMaterielsEtat: idMaterielsEtat,
            },
        );

        await db.query(
            `
            DELETE FROM MATERIEL_ETATS WHERE idMaterielsEtat = :idMaterielsEtat
        ;`,
            {
                idMaterielsEtat: idMaterielsEtat,
            },
        );

        logger.info("Suppression réussie de l'état matériel " + idMaterielsEtat, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info("Suppression en échec de l'état matériel " + idMaterielsEtat, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const lieuxDelete = async (idLogger, idLieu) => {
    try {
        logger.info('Suppression du lieu ' + idLieu, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM LIEUX WHERE idLieu = :idLieu
        ;`,
            {
                idLieu: idLieu,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            UPDATE LOTS_LOTS SET idLieu = Null WHERE idLieu = :idLieu
        ;`,
            {
                idLieu: idLieu,
            },
        );
        await db.query(
            `
            UPDATE COMMANDES SET idLieuLivraison = Null WHERE idLieuLivraison = :idLieu
        ;`,
            {
                idLieu: idLieu,
            },
        );
        await db.query(
            `
            UPDATE RESERVES_CONTENEUR SET idLieu = Null WHERE idLieu = :idLieu
        ;`,
            {
                idLieu: idLieu,
            },
        );
        await db.query(
            `
            UPDATE VEHICULES SET idLieu = Null WHERE idLieu = :idLieu
        ;`,
            {
                idLieu: idLieu,
            },
        );

        await db.query(
            `
            DELETE FROM LIEUX WHERE idLieu = :idLieu
        ;`,
            {
                idLieu: idLieu,
            },
        );

        logger.info('Suppression réussie du lieu ' + idLieu, { idPersonne: idLogger });
        return true;
    } catch (error) {
        logger.info('Suppression en échec du lieu ' + idLieu, { idPersonne: idLogger });
        logger.error(error);
        return false;
    }
};

const lotsConsommationsDelete = async (idLogger, idConsommation) => {
    try {
        logger.info(
            'Suppression du rapport de consommation de consommables bénévoles ' + idConsommation,
            { idPersonne: idLogger },
        );

        let getInitialData = await db.query(
            `
            SELECT * FROM LOTS_CONSOMMATION WHERE idConsommation = :idConsommation
        ;`,
            {
                idConsommation: idConsommation,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            DELETE FROM LOTS_CONSOMMATION_MATERIEL WHERE idConsommation = :idConsommation
        ;`,
            {
                idConsommation: idConsommation,
            },
        );

        await db.query(
            `
            DELETE FROM LOTS_CONSOMMATION WHERE idConsommation = :idConsommation
        ;`,
            {
                idConsommation: idConsommation,
            },
        );

        logger.info(
            'Suppression réussie du rapport de consommation de consommables bénévoles ' +
                idConsommation,
            { idPersonne: idLogger },
        );
        return true;
    } catch (error) {
        logger.info(
            'Suppression en échec du rapport de consommation de consommables bénévoles ' +
                idConsommation,
            { idPersonne: idLogger },
        );
        logger.error(error);
        return false;
    }
};

const lotsDelete = async (idLogger, idLot) => {
    try {
        logger.info('Suppression du lot ' + idLot, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM LOTS_LOTS WHERE idLot = :idLot
        ;`,
            {
                idLot: idLot,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        let inventairesADrop = await db.query(
            `
            SELECT * FROM INVENTAIRES WHERE idLot = :idLot
        ;`,
            {
                idLot: idLot,
            },
        );
        for (const inventaire of inventairesADrop) {
            await lotsInventaireDelete('SYSTEM', inventaire.idInventaire);
        }

        let alertesADrop = await db.query(
            `
            SELECT * FROM LOTS_ALERTES WHERE idLot = :idLot
        ;`,
            {
                idLot: idLot,
            },
        );
        for (const alerte of alertesADrop) {
            await alerteBenevoleLotDelete('SYSTEM', alerte.idAlerte);
        }

        await db.query(
            `
            UPDATE MATERIEL_SAC SET idLot = Null WHERE idLot = :idLot
        ;`,
            {
                idLot: idLot,
            },
        );

        await db.query(
            `
            UPDATE LOTS_CONSOMMATION_MATERIEL SET idLot = Null WHERE idLot = :idLot
        ;`,
            {
                idLot: idLot,
            },
        );

        await db.query(
            `
            DELETE FROM LOTS_LOTS WHERE idLot = :idLot
        ;`,
            {
                idLot: idLot,
            },
        );

        logger.info('Suppression réussie du lot ' + idLot, { idPersonne: idLogger });
        return true;
    } catch (error) {
        logger.info('Suppression en échec du lot ' + idLot, { idPersonne: idLogger });
        logger.error(error);
        return false;
    }
};

const lotsInventaireDelete = async (idLogger, idInventaire) => {
    try {
        logger.info("Suppression de l'inventaire de lot " + idInventaire, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM INVENTAIRES WHERE idInventaire = :idInventaire
        ;`,
            {
                idInventaire: idInventaire,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            DELETE FROM INVENTAIRES_CONTENUS WHERE idInventaire = :idInventaire
        ;`,
            {
                idInventaire: idInventaire,
            },
        );

        await db.query(
            `
            DELETE FROM LOTS_INVENTAIRES_TEMP WHERE idInventaire = :idInventaire
        ;`,
            {
                idInventaire: idInventaire,
            },
        );

        await db.query(
            `
            DELETE FROM INVENTAIRES WHERE idInventaire = :idInventaire
        ;`,
            {
                idInventaire: idInventaire,
            },
        );

        logger.info("Suppression réussie de l'inventaire de lot " + idInventaire, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info("Suppression en échec de l'inventaire de lot " + idInventaire, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const materielsDelete = async (idLogger, idElement) => {
    try {
        logger.info("Suppression de l'élément matériel " + idElement, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM MATERIEL_ELEMENT e LEFT OUTER JOIN MATERIEL_CATALOGUE c ON e.idMaterielCatalogue = c.idMaterielCatalogue WHERE idElement = :idElement
        ;`,
            {
                idElement: idElement,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            DELETE FROM MATERIEL_ELEMENT WHERE idElement = :idElement
        ;`,
            {
                idElement: idElement,
            },
        );

        if (getInitialData[0].idLot > 0) {
            await conformite.checkOneConf(getInitialData[0].idLot);
        }

        logger.info("Suppression réussie de l'élément matériel " + idElement, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info("Suppression en échec de l'élément matériel " + idElement, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const referentielsDelete = async (idLogger, idTypeLot) => {
    try {
        logger.info('Suppression du référentiel ' + idTypeLot, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM LOTS_TYPES WHERE idTypeLot = :idTypeLot
        ;`,
            {
                idTypeLot: idTypeLot,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            UPDATE LOTS_LOTS SET idTypeLot = Null WHERE idTypeLot = :idTypeLot
        ;`,
            {
                idTypeLot: idTypeLot,
            },
        );

        await db.query(
            `
            DELETE FROM REFERENTIELS WHERE idTypeLot = :idTypeLot
        ;`,
            {
                idTypeLot: idTypeLot,
            },
        );

        await db.query(
            `
            DELETE FROM LOTS_TYPES WHERE idTypeLot = :idTypeLot
        ;`,
            {
                idTypeLot: idTypeLot,
            },
        );

        logger.info('Suppression réussie du référentiel ' + idTypeLot, { idPersonne: idLogger });
        return true;
    } catch (error) {
        logger.info('Suppression en échec du référentiel ' + idTypeLot, { idPersonne: idLogger });
        logger.error(error);
        return false;
    }
};

const reserveConteneurDelete = async (idLogger, idConteneur) => {
    try {
        logger.info('Suppression du conteneur de réserve ' + idConteneur, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM RESERVES_CONTENEUR WHERE idConteneur = :idConteneur
        ;`,
            {
                idConteneur: idConteneur,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        let inventairesADrop = await db.query(
            `
            SELECT * FROM RESERVES_INVENTAIRES WHERE idConteneur = :idConteneur
        ;`,
            {
                idConteneur: idConteneur,
            },
        );
        for (const inventaire of inventairesADrop) {
            await reserveInventaireDelete('SYSTEM', inventaire.idReserveInventaire);
        }

        await db.query(
            `
            UPDATE RESERVES_MATERIEL SET idConteneur = Null WHERE idConteneur = :idConteneur
        ;`,
            {
                idConteneur: idConteneur,
            },
        );

        await db.query(
            `
            UPDATE LOTS_CONSOMMATION_MATERIEL SET idConteneur = Null WHERE idConteneur = :idConteneur
        ;`,
            {
                idConteneur: idConteneur,
            },
        );

        await db.query(
            `
            DELETE FROM RESERVES_CONTENEUR WHERE idConteneur = :idConteneur
        ;`,
            {
                idConteneur: idConteneur,
            },
        );

        logger.info('Suppression réussie du conteneur de réserve ' + idConteneur, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info('Suppression en échec du conteneur de réserve ' + idConteneur, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const reserveInventaireDelete = async (idLogger, idReserveInventaire) => {
    try {
        logger.info("Suppression de l'inventaire de reserve " + idReserveInventaire, {
            idPersonne: idLogger,
        });

        let getInitialData = await db.query(
            `
            SELECT * FROM RESERVES_INVENTAIRES WHERE idReserveInventaire = :idReserveInventaire
        ;`,
            {
                idReserveInventaire: idReserveInventaire,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            DELETE FROM RESERVES_INVENTAIRES_CONTENUS WHERE idReserveInventaire = :idReserveInventaire
        ;`,
            {
                idReserveInventaire: idReserveInventaire,
            },
        );

        await db.query(
            `
            DELETE FROM RESERVES_INVENTAIRES_TEMP WHERE idReserveInventaire = :idReserveInventaire
        ;`,
            {
                idReserveInventaire: idReserveInventaire,
            },
        );

        await db.query(
            `
            DELETE FROM RESERVES_INVENTAIRES WHERE idReserveInventaire = :idReserveInventaire
        ;`,
            {
                idReserveInventaire: idReserveInventaire,
            },
        );

        logger.info("Suppression réussie de l'inventaire de reserve " + idReserveInventaire, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info("Suppression en échec de l'inventaire de reserve " + idReserveInventaire, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const reserveMaterielDelete = async (idLogger, idReserveElement) => {
    try {
        logger.info('Suppression du matériel de reserve ' + idReserveElement, {
            idPersonne: idLogger,
        });

        let getInitialData = await db.query(
            `
            SELECT * FROM RESERVES_MATERIEL WHERE idReserveElement = :idReserveElement
        ;`,
            {
                idReserveElement: idReserveElement,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            DELETE FROM RESERVES_MATERIEL WHERE idReserveElement = :idReserveElement
        ;`,
            {
                idReserveElement: idReserveElement,
            },
        );

        logger.info('Suppression réussie du matériel de reserve ' + idReserveElement, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info('Suppression en échec du matériel de reserve ' + idReserveElement, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const sacsDelete = async (idLogger, idSac) => {
    try {
        logger.info('Suppression du sac ' + idSac, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM MATERIEL_SAC WHERE idSac = :idSac
        ;`,
            {
                idSac: idSac,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        let emplacementsASupprimer = await db.query(
            `
            SELECT * FROM MATERIEL_EMPLACEMENT WHERE idSac = :idSac
        ;`,
            {
                idSac: idSac,
            },
        );
        for (const emp of emplacementsASupprimer) {
            await emplacementsDelete('SYSTEM', emp.idEmplacement);
        }

        await db.query(
            `
            DELETE FROM MATERIEL_SAC WHERE idSac = :idSac
        ;`,
            {
                idSac: idSac,
            },
        );

        logger.info('Suppression réussie du sac ' + idSac, { idPersonne: idLogger });
        return true;
    } catch (error) {
        logger.info('Suppression en échec du sac ' + idSac, { idPersonne: idLogger });
        logger.error(error);
        return false;
    }
};

const tenuesAffectationsDelete = async (idLogger, idTenue, reintegration) => {
    try {
        logger.info("Suppression de l'affecation de la tenue " + idTenue, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM TENUES_AFFECTATION WHERE idTenue = :idTenue
        ;`,
            {
                idTenue: idTenue,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        if (reintegration == true) {
            await db.query(
                `
                UPDATE TENUES_CATALOGUE SET stockCatalogueTenue = stockCatalogueTenue + 1 WHERE idMaterielCatalogue = :idMaterielCatalogue
            ;`,
                {
                    idMaterielCatalogue: getInitialData[0].idMaterielCatalogue,
                },
            );
        }

        await db.query(
            `
            DELETE FROM TENUES_AFFECTATION WHERE idTenue = :idTenue
        ;`,
            {
                idTenue: idTenue,
            },
        );

        logger.info("Suppression réussie de l'affecation de la tenue " + idTenue, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info("Suppression en échec de l'affecation de la tenue " + idTenue, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const tenuesCatalogueDelete = async (idLogger, idCatalogueTenue) => {
    try {
        logger.info("Suppression d'une entrée dans le stock des tenues " + idCatalogueTenue, {
            idPersonne: idLogger,
        });

        let getInitialData = await db.query(
            `
            SELECT * FROM TENUES_CATALOGUE WHERE idCatalogueTenue = :idCatalogueTenue
        ;`,
            {
                idCatalogueTenue: idCatalogueTenue,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            DELETE FROM TENUES_CATALOGUE WHERE idCatalogueTenue = :idCatalogueTenue
        ;`,
            {
                idCatalogueTenue: idCatalogueTenue,
            },
        );

        logger.info(
            "Suppression réussie d'une entrée dans le stock des tenues " + idCatalogueTenue,
            { idPersonne: idLogger },
        );
        return true;
    } catch (error) {
        logger.info(
            "Suppression en échec d'une entrée dans le stock des tenues " + idCatalogueTenue,
            { idPersonne: idLogger },
        );
        logger.error(error);
        return false;
    }
};

module.exports = {
    catalogueDelete,
    categoriesDelete,
    cautionsDelete,
    codesBarreDelete,
    emplacementsDelete,
    etatsLotsDelete,
    etatsMaterielsDelete,
    lieuxDelete,
    lotsConsommationsDelete,
    lotsDelete,
    lotsInventaireDelete,
    materielsDelete,
    referentielsDelete,
    reserveConteneurDelete,
    reserveInventaireDelete,
    reserveMaterielDelete,
    sacsDelete,
    tenuesAffectationsDelete,
    tenuesCatalogueDelete,
};
