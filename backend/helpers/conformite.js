// Conformité : péremptions anticipées, maintenances et désinfections des véhicules, conformité des lots au
// référentiel, conformité du matériel (opérationnel, véhicules, VHF)
const db = require('../db');
const logger = require('../winstonLogger');

const updatePeremptionsAnticipations = async () => {
    try {
        logger.info(
            "Début de la mise à jour des tables de matériels et stocks pour mise à jour du champ d'anticipation des péremption conformément au catalogue.",
        );
        await db.query(
            `UPDATE MATERIEL_ELEMENT e LEFT OUTER JOIN MATERIEL_CATALOGUE c ON e.idMaterielCatalogue = c.idMaterielCatalogue SET e.peremptionAnticipation = c.peremptionAnticipationOpe WHERE c.peremptionAnticipationOpe IS NOT NULL;`,
        );
        await db.query(
            `UPDATE RESERVES_MATERIEL e LEFT OUTER JOIN MATERIEL_CATALOGUE c ON e.idMaterielCatalogue = c.idMaterielCatalogue SET e.peremptionReserveAnticipation = c.peremptionAnticipationRes WHERE c.peremptionAnticipationRes IS NOT NULL;`,
        );
        await db.query(
            `UPDATE VEHICULES_STOCK e LEFT OUTER JOIN MATERIEL_CATALOGUE c ON e.idMaterielCatalogue = c.idMaterielCatalogue SET e.peremptionAnticipationVehiculesStock = c.peremptionAnticipationVehicule WHERE c.peremptionAnticipationVehicule IS NOT NULL;`,
        );
        await db.query(
            `UPDATE VHF_STOCK e LEFT OUTER JOIN MATERIEL_CATALOGUE c ON e.idMaterielCatalogue = c.idMaterielCatalogue SET e.peremptionAnticipationVhfStock = c.peremptionAnticipationVHF WHERE c.peremptionAnticipationVHF IS NOT NULL;`,
        );
        logger.info(
            "Fin de la mise à jour des tables de matériels et stocks pour mise à jour du champ d'anticipation des péremption conformément au catalogue.",
        );

        logger.info(
            'Début de la mise à jour des tables de matériels et stocks pour vider le champ péremption des éléments à qtt nulle.',
        );
        await db.query(`UPDATE MATERIEL_ELEMENT SET peremption = null WHERE quantite = 0;`);
        await db.query(
            `UPDATE RESERVES_MATERIEL SET peremptionReserve = null WHERE quantiteReserve = 0;`,
        );
        await db.query(
            `UPDATE VEHICULES_STOCK SET peremptionVehiculesStock = null WHERE quantiteVehiculesStock = 0;`,
        );
        await db.query(
            `UPDATE VHF_STOCK SET peremptionVhfStock = null WHERE quantiteVhfStock = 0;`,
        );
        logger.info(
            'Fin de la mise à jour des tables de matériels et stocks pour vider le champ péremption des éléments à qtt nulle.',
        );
    } catch (error) {
        logger.error(error);
    }
};

const checkVehiculeMaintenance = async (idVehicule) => {
    try {
        let erreurs = 0;

        let alertes = await db.query(
            `
            SELECT
                *
            FROM
                VEHICULES_HEALTH_ALERTES
            WHERE
                idVehicule = :idVehicule
        `,
            {
                idVehicule: idVehicule,
            },
        );

        for (const alerte of alertes) {
            let last = await db.query(
                `
                SELECT
                    MAX(dateHealth) as dateHealth,
                    DATE_ADD(MAX(dateHealth), INTERVAL :frequenceHealth DAY) as nextMaintenance
                FROM
                    VEHICULES_HEALTH_CHECKS c
                    LEFT OUTER JOIN VEHICULES_HEALTH h ON c.idVehiculeHealth = h.idVehiculeHealth
                WHERE
                    idVehicule = :idVehicule
                    AND
                    idHealthType = :idHealthType
            `,
                {
                    idVehicule: idVehicule,
                    idHealthType: alerte.idHealthType,
                    frequenceHealth: alerte.frequenceHealth,
                },
            );

            if (last.length > 0 && last[0].dateHealth != null) {
                if (new Date(last[0].nextMaintenance) <= new Date()) {
                    erreurs += 1;
                }
            } else {
                erreurs += 1;
            }
        }

        if (erreurs == 0) {
            return 0;
        } else {
            return 1;
        }
    } catch (error) {
        logger.error(error);
    }
};

const checkAllMaintenance = async () => {
    try {
        logger.info('Lancement de la vérification des maintenance de tous les véhicules.');

        let allVehicules = await db.query(`
            SELECT * FROM VEHICULES;
        `);
        for (const vehicule of allVehicules) {
            await checkOneMaintenance(vehicule.idVehicule);
        }

        logger.info('Fin de la vérification des maintenance de tous les véhicules.');
    } catch (error) {
        logger.error(error);
    }
};

const checkOneMaintenance = async (idVehicule) => {
    try {
        logger.info('Lancement de la vérification des maintenance du véhicule ' + idVehicule);

        let alertes = await db.query(
            `
            SELECT COUNT(*) as nb FROM VEHICULES_HEALTH_ALERTES WHERE idVehicule = :idVehicule;
        `,
            {
                idVehicule: idVehicule,
            },
        );

        if (alertes[0].nb > 0) {
            if ((await checkVehiculeMaintenance(idVehicule)) == 1) {
                logger.info('Véhicule ' + idVehicule + ' contrôlé en erreur de maintenance.');
                await db.query(
                    `
                    UPDATE VEHICULES SET alerteMaintenance = True WHERE idVehicule = :idVehicule;
                `,
                    {
                        idVehicule: idVehicule,
                    },
                );
            } else {
                logger.info('Véhicule ' + idVehicule + ' contrôlé en maintenance ok.');
                await db.query(
                    `
                    UPDATE VEHICULES SET alerteMaintenance = false WHERE idVehicule = :idVehicule;
                `,
                    {
                        idVehicule: idVehicule,
                    },
                );
            }
        } else {
            logger.warn(
                'Vérification des maintenance du vehicule ' +
                    idVehicule +
                    ' impossible car aucune alerte paramétrée.',
            );
            await db.query(
                `
                UPDATE VEHICULES SET alerteMaintenance = null WHERE idVehicule = :idVehicule;
            `,
                {
                    idVehicule: idVehicule,
                },
            );
        }

        logger.info('Fin de la vérification des maintenance du véhicule ' + idVehicule);
    } catch (error) {
        logger.error(error);
    }
};

const checkVehiculeDesinfection = async (idVehicule) => {
    try {
        let erreurs = 0;

        let alertes = await db.query(
            `
            SELECT
                *
            FROM
                VEHICULES_DESINFECTIONS_ALERTES
            WHERE
                idVehicule = :idVehicule
        `,
            {
                idVehicule: idVehicule,
            },
        );

        for (const alerte of alertes) {
            let last = await db.query(
                `
                SELECT
                    MAX(dateDesinfection) as dateDesinfection,
                    DATE_ADD(MAX(dateDesinfection), INTERVAL :frequenceDesinfection DAY) as nextDesinfection
                FROM
                    VEHICULES_DESINFECTIONS
                WHERE
                    idVehicule = :idVehicule
                    AND
                    idVehiculesDesinfectionsType = :idVehiculesDesinfectionsType
            `,
                {
                    idVehicule: idVehicule,
                    idVehiculesDesinfectionsType: alerte.idVehiculesDesinfectionsType,
                    frequenceDesinfection: alerte.frequenceDesinfection,
                },
            );

            if (last.length > 0 && last[0].dateDesinfection != null) {
                if (new Date(last[0].nextDesinfection) <= new Date()) {
                    erreurs += 1;
                }
            } else {
                erreurs += 1;
            }
        }

        if (erreurs == 0) {
            return 0;
        } else {
            return 1;
        }
    } catch (error) {
        logger.error(error);
    }
};

const checkAllDesinfection = async () => {
    try {
        logger.info('Lancement de la vérification des désinfections de tous les véhicules.');

        let allVehicules = await db.query(`
            SELECT * FROM VEHICULES;
        `);
        for (const vehicule of allVehicules) {
            await checkOneDesinfection(vehicule.idVehicule);
        }

        logger.info('Fin de la vérification des désinfections de tous les véhicules.');
    } catch (error) {
        logger.error(error);
    }
};

const checkOneDesinfection = async (idVehicule) => {
    try {
        logger.info('Lancement de la vérification des désinfections du véhicule ' + idVehicule);

        let alertes = await db.query(
            `
            SELECT COUNT(*) as nb FROM VEHICULES_DESINFECTIONS_ALERTES WHERE idVehicule = :idVehicule;
        `,
            {
                idVehicule: idVehicule,
            },
        );

        if (alertes[0].nb > 0) {
            if ((await checkVehiculeDesinfection(idVehicule)) == 1) {
                logger.info('Véhicule ' + idVehicule + ' contrôlé en erreur de désinfections.');
                await db.query(
                    `
                    UPDATE VEHICULES SET alerteDesinfection = True WHERE idVehicule = :idVehicule;
                `,
                    {
                        idVehicule: idVehicule,
                    },
                );
            } else {
                logger.info('Véhicule ' + idVehicule + ' contrôlé en désinfections ok.');
                await db.query(
                    `
                    UPDATE VEHICULES SET alerteDesinfection = false WHERE idVehicule = :idVehicule;
                `,
                    {
                        idVehicule: idVehicule,
                    },
                );
            }
        } else {
            logger.warn(
                'Vérification des désinfections du vehicule ' +
                    idVehicule +
                    ' impossible car aucune alerte paramétrée.',
            );
            await db.query(
                `
                UPDATE VEHICULES SET alerteDesinfection = null WHERE idVehicule = :idVehicule;
            `,
                {
                    idVehicule: idVehicule,
                },
            );
        }

        logger.info('Fin de la vérification des désinfections du véhicule ' + idVehicule);
    } catch (error) {
        logger.error(error);
    }
};

const checkLotsConf = async (idLot) => {
    try {
        logger.info('Vérification de conformité du lot ' + idLot);
        let errorsConf = 0;

        let lot = await db.query(
            `
            SELECT idTypeLot FROM LOTS_LOTS WHERE idLot = :idLot;
        `,
            {
                idLot: idLot,
            },
        );

        let referentiels = await db.query(
            `
            SELECT
                *
            FROM
                REFERENTIELS r
                LEFT OUTER JOIN LOTS_TYPES t on r.idTypeLot=t.idTypeLot
                LEFT OUTER JOIN VIEW_MATERIEL_CATALOGUE_OPE m on r.idMaterielCatalogue = m.idMaterielCatalogue
            WHERE
                r.idTypeLot = :idTypeLot
        `,
            {
                idTypeLot: lot[0].idTypeLot,
            },
        );
        for (const referentiel of referentiels) {
            let dateMateriel = await db.query(
                `
                SELECT
                    MIN(peremption) as peremption
                FROM
                    MATERIEL_ELEMENT e
                    LEFT OUTER JOIN MATERIEL_EMPLACEMENT p ON e.idEmplacement = p.idEmplacement
                    LEFT OUTER JOIN MATERIEL_SAC s ON p.idSac = s.idSac
                    LEFT OUTER JOIN LOTS_LOTS l ON s.idLot = l.idLot
                WHERE
                    idMaterielCatalogue = :idMaterielCatalogue
                    AND
                    s.idLot = :idLot;
            `,
                {
                    idMaterielCatalogue: referentiel.idMaterielCatalogue,
                    idLot: idLot,
                },
            );
            dateMateriel = dateMateriel[0];

            if (
                referentiel.obligatoire &&
                referentiel.sterilite &&
                new Date(dateMateriel.peremption) < new Date()
            ) {
                errorsConf += 1;
            }
            if (referentiel.obligatoire && referentiel.sterilite && dateMateriel.peremption == 0) {
                errorsConf += 1;
            }
            if (
                referentiel.obligatoire &&
                referentiel.sterilite &&
                dateMateriel.peremption == '0000-00-00'
            ) {
                errorsConf += 1;
            }
            if (
                referentiel.obligatoire &&
                referentiel.sterilite &&
                dateMateriel.peremption == null
            ) {
                errorsConf += 1;
            }

            let quantiteMateriel = await db.query(
                `
                SELECT
                    SUM(quantite) as nb
                FROM
                    MATERIEL_ELEMENT e
                    LEFT OUTER JOIN MATERIEL_EMPLACEMENT p ON e.idEmplacement = p.idEmplacement
                    LEFT OUTER JOIN MATERIEL_SAC s ON p.idSac = s.idSac
                    LEFT OUTER JOIN LOTS_LOTS l ON s.idLot = l.idLot
                WHERE
                    idMaterielCatalogue = :idMaterielCatalogue
                    AND
                    s.idLot = :idLot
                ;
            `,
                {
                    idMaterielCatalogue: referentiel.idMaterielCatalogue,
                    idLot: idLot,
                },
            );
            quantiteMateriel = quantiteMateriel[0];

            if (referentiel.obligatoire && quantiteMateriel.nb < referentiel.quantiteReferentiel) {
                errorsConf += 1;
            }
        }

        if (errorsConf > 0) {
            logger.info('Lot ' + idLot + ' vérifié non-conforme');
            return 1;
        } else {
            logger.info('Lot ' + idLot + ' vérifié conforme');
            return 0;
        }
    } catch (error) {
        logger.error(error);
    }
};

const checkOneConf = async (idLot) => {
    try {
        let lots = await db.query(
            `
            SELECT * FROM LOTS_LOTS WHERE idLot = :idLot;
        `,
            {
                idLot: idLot,
            },
        );

        for (const lot of lots) {
            if (lot.idTypeLot > 0) {
                if ((await checkLotsConf(lot.idLot)) == 1) {
                    await db.query(
                        `
                        UPDATE LOTS_LOTS SET alerteConfRef = True WHERE idLot = :idLot;
                    `,
                        {
                            idLot: lot.idLot,
                        },
                    );
                } else {
                    await db.query(
                        `
                        UPDATE LOTS_LOTS SET alerteConfRef = False WHERE idLot = :idLot;
                    `,
                        {
                            idLot: lot.idLot,
                        },
                    );
                }
            } else {
                await db.query(
                    `
                    UPDATE LOTS_LOTS SET alerteConfRef = null WHERE idLot = :idLot;
                `,
                    {
                        idLot: lot.idLot,
                    },
                );
            }
        }
    } catch (error) {
        logger.error(error);
    }
};

const checkAllConf = async () => {
    try {
        logger.info('Lancement de la vérification de conformité de tous les lots.');

        let lots = await db.query(`
            SELECT * FROM LOTS_LOTS;
        `);
        for (const lot of lots) {
            await checkOneConf(lot.idLot);
        }

        logger.info('Fin de la vérification de conformité de tous les lots.');
    } catch (error) {
        logger.error(error);
    }
};

const updateConformiteMaterielOpe = async (idElement) => {
    try {
        let materiel = await db.query(
            `
            SELECT
                *
            FROM
                MATERIEL_ELEMENT m
                LEFT OUTER JOIN VIEW_MATERIEL_CATALOGUE_OPE c ON m.idMaterielCatalogue = c.idMaterielCatalogue
            WHERE
                idElement = :idElement
        ;`,
            {
                idElement: idElement,
            },
        );
        materiel = materiel[0];

        if (materiel.peremptionAnticipationOpe != null) {
            await db.query(
                `
                UPDATE
                    MATERIEL_ELEMENT
                SET
                    peremptionAnticipation = :peremptionAnticipation
                WHERE
                    idElement = :idElement
            ;`,
                {
                    idElement: idElement,
                    peremptionAnticipation: materiel.peremptionAnticipationOpe,
                },
            );
        }

        if (materiel.quantite == 0) {
            await db.query(
                `
                UPDATE
                    MATERIEL_ELEMENT
                SET
                    peremption = null
                WHERE
                    idElement = :idElement
            ;`,
                {
                    idElement: idElement,
                },
            );
        }
    } catch (error) {
        logger.error(error);
    }
};

const updateConformiteMaterielVehicules = async (idVehiculesStock) => {
    try {
        let materiel = await db.query(
            `
            SELECT
                *
            FROM
                VEHICULES_STOCK m
                LEFT OUTER JOIN VIEW_MATERIEL_CATALOGUE_VEHICULES c ON m.idMaterielCatalogue = c.idMaterielCatalogue
            WHERE
                idVehiculesStock = :idVehiculesStock
        ;`,
            {
                idVehiculesStock: idVehiculesStock,
            },
        );
        materiel = materiel[0];

        if (materiel.peremptionAnticipationVehicule != null) {
            await db.query(
                `
                UPDATE
                    VEHICULES_STOCK
                SET
                    peremptionAnticipationVehiculesStock = :peremptionAnticipationVehicule
                WHERE
                    idVehiculesStock = :idVehiculesStock
            ;`,
                {
                    idVehiculesStock: idVehiculesStock,
                    peremptionAnticipationVehicule: materiel.peremptionAnticipationVehicule,
                },
            );
        }

        if (materiel.quantiteVehiculesStock == 0) {
            await db.query(
                `
                UPDATE
                    VEHICULES_STOCK
                SET
                    peremptionVehiculesStock = null
                WHERE
                    idVehiculesStock = :idVehiculesStock
            ;`,
                {
                    idVehiculesStock: idVehiculesStock,
                },
            );
        }
    } catch (error) {
        logger.error(error);
    }
};

const updateConformiteMaterielVhf = async (idVhfStock) => {
    try {
        let materiel = await db.query(
            `
            SELECT
                *
            FROM
                VHF_STOCK m
                LEFT OUTER JOIN VIEW_MATERIEL_CATALOGUE_VHF c ON m.idMaterielCatalogue = c.idMaterielCatalogue
            WHERE
                idVhfStock = :idVhfStock
        ;`,
            {
                idVhfStock: idVhfStock,
            },
        );
        materiel = materiel[0];

        if (materiel.peremptionAnticipationVHF != null) {
            await db.query(
                `
                UPDATE
                    VHF_STOCK
                SET
                    peremptionAnticipationVhfStock = :peremptionAnticipationVHF
                WHERE
                    idVhfStock = :idVhfStock
            ;`,
                {
                    idVhfStock: idVhfStock,
                    peremptionAnticipationVHF: materiel.peremptionAnticipationVHF,
                },
            );
        }

        if (materiel.quantiteVhfStock == 0) {
            await db.query(
                `
                UPDATE
                    VHF_STOCK
                SET
                    peremptionVhfStock = null
                WHERE
                    idVhfStock = :idVhfStock
            ;`,
                {
                    idVhfStock: idVhfStock,
                },
            );
        }
    } catch (error) {
        logger.error(error);
    }
};

module.exports = {
    updatePeremptionsAnticipations,
    checkAllMaintenance,
    checkOneMaintenance,
    checkAllDesinfection,
    checkOneDesinfection,
    checkOneConf,
    checkAllConf,
    updateConformiteMaterielOpe,
    updateConformiteMaterielVehicules,
    updateConformiteMaterielVhf,
};
