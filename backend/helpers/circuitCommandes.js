// Circuit des commandes et centres de coûts : totaux, valideurs, contraintes avant changement d'état, notifications,
// fil des commentaires, gestionnaires
const db = require('../db');
const logger = require('../winstonLogger');
const fonctionsMail = require('./fonctionsMail');

const calculerTotalCommande = async (idCommande) => {
    try {
        await db.query(
            `
            UPDATE
                COMMANDES
            SET
                montantTotal = (
                    SELECT
                        CAST(IFNULL(SUM(prixProduitTTC*quantiteCommande),0) AS DECIMAL(10,2)) AS total
                    FROM
                        COMMANDES_MATERIEL c
                        LEFT OUTER JOIN VIEW_MATERIEL_CATALOGUE_OPE m ON c.idMaterielCatalogue = m.idMaterielCatalogue 
                    WHERE
                        idCommande = :idCommande
                )
            WHERE
                idCommande = :idCommande
        `,
            {
                idCommande: idCommande,
            },
        );
    } catch (error) {
        logger.error(error);
    }
};

const calculerTousTotauxCommandes = async () => {
    try {
        let getAllCommandes = await db.query(`
            SELECT
                idCommande
            FROM
                COMMANDES
        `);
        for (const commande of getAllCommandes) {
            await calculerTotalCommande(commande.idCommande);
        }
    } catch (error) {
        logger.error(error);
    }
};

const getValideurs = async (idCommande) => {
    try {
        let commande = await db.query(
            `
            SELECT
                idCentreDeCout
            FROM
                COMMANDES
            WHERE
                idCommande = :idCommande
        ;`,
            {
                idCommande: idCommande,
            },
        );
        commande = commande[0];

        const getValideursUniversels = await db.query(`
            SELECT
                idPersonne,    
                idPersonne as value,
                identifiant as label
            FROM
                VIEW_HABILITATIONS
            WHERE
                commande_valider_delegate = 1
        ;`);

        if (!commande.idCentreDeCout || commande.idCentreDeCout == null) {
            return getValideursUniversels;
        }

        const getValideursCentreDeCout = await db.query(
            `
            SELECT
                c.idPersonne,
                p.identifiant
            FROM
                CENTRE_COUTS_PERSONNES c
                LEFT OUTER JOIN PERSONNE_REFERENTE p ON c.idPersonne = p.idPersonne
            WHERE
                c.idCentreDeCout = :idCentreDeCout
        ;`,
            {
                idCentreDeCout: commande.idCentreDeCout,
            },
        );
        let valideursPotentiels = [];
        for (const personne of getValideursCentreDeCout) {
            if ((await cmdEstValideur(personne.idPersonne, idCommande)) == true) {
                valideursPotentiels.push({
                    idPersonne: personne.idPersonne,
                    value: personne.idPersonne,
                    label: personne.identifiant,
                });
            }
        }

        if (valideursPotentiels.length > 0) {
            return valideursPotentiels;
        }

        return getValideursUniversels;
    } catch (error) {
        logger.error(error);
        return [];
    }
};

const cmdEstValideur = async (idPersonne, idCommande) => {
    try {
        let commande = await db.query(
            `
            SELECT
                *
            FROM
                COMMANDES
            WHERE
                idCommande = :idCommande
        `,
            {
                idCommande: idCommande,
            },
        );
        commande = commande[0];

        if (!commande.idCentreDeCout || commande.idCentreDeCout == null) {
            return false;
        }

        let centreDeCout = await db.query(
            `
            SELECT
                *
            FROM
                CENTRE_COUTS
            WHERE
                idCentreDeCout = :idCentreDeCout
        ;`,
            {
                idCentreDeCout: commande.idCentreDeCout,
            },
        );
        centreDeCout = centreDeCout[0];

        let pouvoirsvalidation = await db.query(
            `
            SELECT
                idPersonne,
                montantMaxValidation,
                depasseBudget,
                validerClos
            FROM
                CENTRE_COUTS_PERSONNES
            WHERE
                idCentreDeCout = :idCentreDeCout
                AND idPersonne = :idPersonne
        ;`,
            {
                idCentreDeCout: commande.idCentreDeCout,
                idPersonne: idPersonne,
            },
        );

        let enApprocheSurCentreCout = await db.query(
            `
            SELECT
                SUM(montantTotal) as enApproche
            FROM
                COMMANDES
            WHERE
                idCentreDeCout = :idCentreDeCout
                AND integreCentreCouts = 0
                AND idEtat != 8
                AND idEtat != 1
                AND idEtat != 2
        ;`,
            {
                idCentreDeCout: commande.idCentreDeCout,
            },
        );
        enApprocheSurCentreCout = enApprocheSurCentreCout[0].enApproche;

        let encoursCentreCout = await db.query(
            `
            SELECT
                COALESCE(SUM(montantEntrant),0)-COALESCE(SUM(montantSortant),0) as encours
            FROM
                CENTRE_COUTS_OPERATIONS
            WHERE
                idCentreDeCout = :idCentreDeCout
        ;`,
            {
                idCentreDeCout: commande.idCentreDeCout,
            },
        );
        encoursCentreCout = encoursCentreCout[0].encours;

        let disponible = encoursCentreCout - enApprocheSurCentreCout;

        let centreOuvert;
        if (centreDeCout.dateFermeture == null) {
            if (new Date(centreDeCout.dateOuverture) <= new Date()) {
                centreOuvert = true;
            } else {
                centreOuvert = false;
            }
        } else {
            if (new Date(centreDeCout.dateFermeture) < new Date()) {
                centreOuvert = false;
            } else {
                if (new Date(centreDeCout.dateOuverture) <= new Date()) {
                    centreOuvert = true;
                } else {
                    centreOuvert = false;
                }
            }
        }

        for (const pouvoir of pouvoirsvalidation) {
            if (pouvoir.montantMaxValidation == null) {
                if (centreOuvert == false && pouvoir.validerClos == false) {
                    return false;
                }

                if (commande.montantTotal >= disponible && pouvoir.depasseBudget == false) {
                    return false;
                }

                return true;
            } else {
                if (pouvoir.montantMaxValidation >= commande.montantTotal) {
                    if (centreOuvert == false && pouvoir.validerClos == false) {
                        return false;
                    }

                    if (commande.montantTotal > disponible && pouvoir.depasseBudget == false) {
                        return false;
                    }

                    return true;
                } else {
                    return false;
                }
            }
        }

        return false;
    } catch (error) {
        logger.error(error);
        return false;
    }
};

const verificationContraintesCmd = async (idCommande) => {
    try {
        let commande = await db.query(
            `
            SELECT
                *
            FROM
                COMMANDES
            WHERE
                idCommande = :idCommande
        ;`,
            {
                idCommande: idCommande,
            },
        );
        commande = commande[0];

        let contraintes = await db.query(`
            SELECT
                *
            FROM
                COMMANDES_CONTRAINTES
        ;`);
        for (const contrainte of contraintes) {
            let contrainteRespectee = false;

            // vérification des possibles contraintes une à une
            if (contrainte.fournisseurObligatoire == true) {
                if (commande.idFournisseur != null && commande.idFournisseur > 0) {
                    contrainteRespectee = true;
                } else {
                    contrainteRespectee = false;
                }
            }

            if (contrainte.minDemandeurs && contrainte.minDemandeurs > 0) {
                let personnes = await db.query(
                    `
                    SELECT
                        p.idPersonne as value,
                        p.identifiant as label
                    FROM
                        COMMANDES_DEMANDEURS c
                        LEFT OUTER JOIN PERSONNE_REFERENTE p ON p.idPersonne = c.idDemandeur
                    WHERE
                        c.idCommande = :idCommande
                ;`,
                    {
                        idCommande: idCommande,
                    },
                );
                if (personnes.length >= contrainte.minDemandeurs) {
                    contrainteRespectee = true;
                } else {
                    contrainteRespectee = false;
                }
            }

            if (contrainte.minAffectees && contrainte.minAffectees > 0) {
                let personnes = await db.query(
                    `
                    SELECT
                        p.idPersonne as value,
                        p.identifiant as label
                    FROM
                        COMMANDES_AFFECTEES c
                        LEFT OUTER JOIN PERSONNE_REFERENTE p ON p.idPersonne = c.idAffectee
                    WHERE
                        c.idCommande = :idCommande
                ;`,
                    {
                        idCommande: idCommande,
                    },
                );
                if (personnes.length >= contrainte.minAffectees) {
                    contrainteRespectee = true;
                } else {
                    contrainteRespectee = false;
                }
            }

            if (contrainte.minObservateurs && contrainte.minObservateurs > 0) {
                let personnes = await db.query(
                    `
                    SELECT
                        p.idPersonne as value,
                        p.identifiant as label
                    FROM
                        COMMANDES_OBSERVATEURS c
                        LEFT OUTER JOIN PERSONNE_REFERENTE p ON p.idPersonne = c.idObservateur
                    WHERE
                        c.idCommande = :idCommande
                ;`,
                    {
                        idCommande: idCommande,
                    },
                );
                if (personnes.length >= contrainte.minObservateurs) {
                    contrainteRespectee = true;
                } else {
                    contrainteRespectee = false;
                }
            }

            if (contrainte.minValideurs && contrainte.minValideurs > 0) {
                let personnes = await getValideurs(idCommande);
                if (personnes.length >= contrainte.minValideurs) {
                    contrainteRespectee = true;
                } else {
                    contrainteRespectee = false;
                }
            }

            if (
                contrainte.idTypeDocumentObligatoire != null &&
                contrainte.idTypeDocumentObligatoire > 0 &&
                contrainte.nbTypeDocumentObligatoire > 0
            ) {
                let documents = await db.query(
                    `
                    SELECT
                        *
                    FROM
                        DOCUMENTS_COMMANDES
                    WHERE
                        idCommande = :idCommande
                        AND
                        idTypeDocument = :idTypeDocument
                ;`,
                    {
                        idCommande: idCommande,
                        idTypeDocument: contrainte.idTypeDocumentObligatoire,
                    },
                );
                if (documents.length >= contrainte.nbTypeDocumentObligatoire) {
                    contrainteRespectee = true;
                } else {
                    contrainteRespectee = false;
                }
            }

            if (contrainte.minMontant != null) {
                if (commande.montantTotal >= contrainte.minMontant) {
                    contrainteRespectee = true;
                } else {
                    contrainteRespectee = false;
                }
            }

            if (contrainte.maxMontant != null) {
                if (commande.montantTotal <= contrainte.maxMontant) {
                    contrainteRespectee = true;
                } else {
                    contrainteRespectee = false;
                }
            }

            if (contrainte.minQttMateriel != null && contrainte.minQttMateriel > 0) {
                let materiels = await db.query(
                    `
                    SELECT
                        m.*,
                        c.libelleMateriel
                    FROM
                        COMMANDES_MATERIEL m
                        LEFT OUTER JOIN VIEW_MATERIEL_CATALOGUE_OPE c ON m.idMaterielCatalogue = c.idMaterielCatalogue
                    WHERE
                        m.idCommande = :idCommande
                ;`,
                    {
                        idCommande: idCommande,
                    },
                );

                if (materiels.length >= contrainte.minQttMateriel) {
                    contrainteRespectee = true;
                } else {
                    contrainteRespectee = false;
                }
            }

            if (contrainte.integrationStockObligatoire == true) {
                let totalATransferer = await db.query(
                    `
                    SELECT
                        SUM(quantiteAtransferer) as totalATransferer
                    FROM
                        COMMANDES_MATERIEL
                    WHERE
                        idCommande = :idCommande
                ;`,
                    {
                        idCommande: idCommande,
                    },
                );
                totalATransferer = totalATransferer[0].totalATransferer;

                if (totalATransferer > 0) {
                    contrainteRespectee = false;
                } else {
                    contrainteRespectee = true;
                }
            }

            if (contrainte.centreCoutsObligatoire == true) {
                if (commande.idCentreDeCout != null && commande.idCentreDeCout > 0) {
                    contrainteRespectee = true;
                } else {
                    contrainteRespectee = false;
                }
            }

            if (contrainte.lieuLivraisonObligatoire == true) {
                if (commande.idLieuLivraison != null && commande.idLieuLivraison > 0) {
                    contrainteRespectee = true;
                } else {
                    contrainteRespectee = false;
                }
            }

            if (contrainte.remarquesGeneralesObligatoires == true) {
                if (commande.remarquesGenerales != null && commande.remarquesGenerales != '') {
                    contrainteRespectee = true;
                } else {
                    contrainteRespectee = false;
                }
            }

            if (contrainte.remarquesValidationObligatoire == true) {
                if (commande.remarquesValidation != null && commande.remarquesValidation != '') {
                    contrainteRespectee = true;
                } else {
                    contrainteRespectee = false;
                }
            }

            if (contrainte.remarquesLivraisonsObligatoire == true) {
                if (commande.remarquesLivraison != null && commande.remarquesLivraison != '') {
                    contrainteRespectee = true;
                } else {
                    contrainteRespectee = false;
                }
            }

            if (contrainte.referenceCommandeFournisseurObligatoire == true) {
                if (
                    commande.numCommandeFournisseur != null &&
                    commande.numCommandeFournisseur != ''
                ) {
                    contrainteRespectee = true;
                } else {
                    contrainteRespectee = false;
                }
            }

            if (contrainte.datePassageCommandeObligatoire == true) {
                if (commande.datePassage != null && commande.datePassage != '') {
                    contrainteRespectee = true;
                } else {
                    contrainteRespectee = false;
                }
            }

            if (contrainte.datePrevueLivraisonObligatoire == true) {
                if (commande.dateLivraisonPrevue != null && commande.dateLivraisonPrevue != '') {
                    contrainteRespectee = true;
                } else {
                    contrainteRespectee = false;
                }
            }

            if (contrainte.dateLivraisonEffectiveObligatoire == true) {
                if (
                    commande.dateLivraisoneffective != null &&
                    commande.dateLivraisoneffective != ''
                ) {
                    contrainteRespectee = true;
                } else {
                    contrainteRespectee = false;
                }
            }

            contrainte.contrainteRespectee = contrainteRespectee;
        }

        let etatsCommandes = await db.query(
            `
            SELECT
                *
            FROM
                COMMANDES_ETATS
            WHERE
                idEtat <> :etatActuel
        ;`,
            {
                etatActuel: commande.idEtat,
            },
        );
        for (const futurEtat of etatsCommandes) {
            let passagePossible = false;
            let contraintesQuiAppliquent = contraintes.filter(
                (ctr) =>
                    ctr.idEtatInitial == commande.idEtat && ctr.idEtatFinal == futurEtat.idEtat,
            );

            if (contraintesQuiAppliquent.length == 0) {
                passagePossible = true;
            } else {
                let contraintesKO = contraintesQuiAppliquent.filter(
                    (ctr) => ctr.contrainteRespectee != true,
                );
                passagePossible = contraintesKO.length == 0 ? true : false;
            }

            futurEtat.passagePossible = passagePossible;
        }

        return {
            contraintes: contraintes.filter((ctr) => ctr.idEtatInitial == commande.idEtat),
            possiblesMovesTo: etatsCommandes,
        };
    } catch (error) {
        logger.error(error);
    }
};

const verificationAvantChangementEtatCmd = async (idCommande, idEtatCible) => {
    try {
        let verificationContraintes = await verificationContraintesCmd(idCommande);

        let move = verificationContraintes.possiblesMovesTo.filter(
            (move) => move.idEtat == idEtatCible,
        );
        if (move.length != 1) {
            return false;
        } else {
            return move[0].passagePossible;
        }
    } catch (error) {
        logger.error(error);
    }
};

const envoyerNotifAuChangementStatutCommande = async (idCommande, idEtatCible) => {
    try {
        let configForNotif = await db.query('SELECT * FROM CONFIG;');
        configForNotif = configForNotif[0];

        let commande = await db.query(
            `
            SELECT
                savHistorique
            FROM
                COMMANDES
            WHERE
                idCommande = :idCommande
            ;
        `,
            {
                idCommande: idCommande || null,
            },
        );
        let savHistorique = commande[0].savHistorique;

        const demandeurs = await db.query(
            `
            SELECT
                pr.idPersonne
            FROM
                COMMANDES_DEMANDEURS ca
                LEFT OUTER JOIN PERSONNE_REFERENTE pr ON ca.idDemandeur = pr.idPersonne
            WHERE
                idCommande = :idCommande
                AND mailPersonne != ''
                AND mailPersonne IS NOT NULL
            ;
        `,
            {
                idCommande: idCommande || null,
            },
        );

        const affectees = await db.query(
            `
            SELECT
                pr.idPersonne
            FROM
                COMMANDES_AFFECTEES ca
                LEFT OUTER JOIN PERSONNE_REFERENTE pr ON ca.idAffectee = pr.idPersonne
            WHERE
                idCommande = :idCommande
                AND mailPersonne != ''
                AND mailPersonne IS NOT NULL
            ;
        `,
            {
                idCommande: idCommande || null,
            },
        );

        const observateurs = await db.query(
            `
            SELECT
                pr.idPersonne
            FROM
                COMMANDES_OBSERVATEURS ca
                LEFT OUTER JOIN PERSONNE_REFERENTE pr ON ca.idObservateur = pr.idPersonne
            WHERE
                idCommande = :idCommande
                AND mailPersonne != ''
                AND mailPersonne IS NOT NULL
            ;
        `,
            {
                idCommande: idCommande || null,
            },
        );

        const valideurs = await getValideurs(idCommande);

        const responsablesCentreCouts = await db.query(
            `
            SELECT
                p.idPersonne
            FROM
                CENTRE_COUTS_PERSONNES c
                INNER JOIN PERSONNE_REFERENTE p ON c.idPersonne = p.idPersonne
            WHERE
                idCentreDeCout = (SELECT idCentreDeCout FROM COMMANDES WHERE idCommande = :idCommande);
        `,
            {
                idCommande: idCommande || null,
            },
        );

        switch (idEtatCible) {
            case 1:
                logger.debug(
                    'Envoi de notifications pour la commande ' +
                        idCommande +
                        ' qui passe au statut 1',
                );
                if (configForNotif.notifications_commandes_demandeur_validationNOK) {
                    for (const personne of demandeurs) {
                        await fonctionsMail.registerToMailQueue({
                            typeMail: 'commandeNotif',
                            idObject: idCommande,
                            idPersonne: personne.idPersonne,
                            otherSubject: 'Commande refusée',
                            otherContent:
                                'La commande dont vous êtes le demandeur a été refusée et est à nouveau disponible pour édition.',
                        });
                    }
                }
                if (configForNotif.notifications_commandes_valideur_validationNOK) {
                    for (const personne of valideurs) {
                        await fonctionsMail.registerToMailQueue({
                            typeMail: 'commandeNotif',
                            idObject: idCommande,
                            idPersonne: personne.idPersonne,
                            otherSubject: 'Commande refusée',
                            otherContent: 'La commande dont vous êtes le valideur a été refusée.',
                        });
                    }
                }
                if (configForNotif.notifications_commandes_affectee_validationNOK) {
                    for (const personne of affectees) {
                        await fonctionsMail.registerToMailQueue({
                            typeMail: 'commandeNotif',
                            idObject: idCommande,
                            idPersonne: personne.idPersonne,
                            otherSubject: 'Commande refusée',
                            otherContent:
                                'La commande qui vous est affectée a été refusée et est à nouveau disponible pour édition.',
                        });
                    }
                }
                if (configForNotif.notifications_commandes_observateur_validationNOK) {
                    for (const personne of observateurs) {
                        await fonctionsMail.registerToMailQueue({
                            typeMail: 'commandeNotif',
                            idObject: idCommande,
                            idPersonne: personne.idPersonne,
                            otherSubject: 'Commande refusée',
                            otherContent:
                                'Pour information, la commande dont vous êtes observateur a été refusée.',
                        });
                    }
                }
                break;

            case 2:
                logger.debug(
                    'Envoi de notifications pour la commande ' +
                        idCommande +
                        ' qui passe au statut 2',
                );
                if (configForNotif.notifications_commandes_demandeur_validation) {
                    for (const personne of demandeurs) {
                        await fonctionsMail.registerToMailQueue({
                            typeMail: 'commandeNotif',
                            idObject: idCommande,
                            idPersonne: personne.idPersonne,
                            otherSubject: 'Validation demandée',
                            otherContent:
                                'La commande dont vous êtes le demandeur a bien été soumise à validation. Elle sera traitée par les personnes affectées dès lors que les valideurs auront approuvé la commande.',
                        });
                    }
                }
                if (configForNotif.notifications_commandes_valideur_validation) {
                    for (const personne of valideurs) {
                        await fonctionsMail.registerToMailQueue({
                            typeMail: 'commandeNotif',
                            idObject: idCommande,
                            idPersonne: personne.idPersonne,
                            otherSubject: 'Demande de validation en cours chez vous',
                            otherContent:
                                "La commande dont vous êtes le valideur a été soumise à validation. Merci de vous connecter à l'application pour valider ou refuser la commande.",
                        });
                    }
                }
                if (configForNotif.notifications_commandes_affectee_validation) {
                    for (const personne of affectees) {
                        await fonctionsMail.registerToMailQueue({
                            typeMail: 'commandeNotif',
                            idObject: idCommande,
                            idPersonne: personne.idPersonne,
                            otherSubject: 'Validation demandée',
                            otherContent:
                                'La commande qui vous est affectée a été soumise à validation. Vous serez en mesure de travailler dessus dès que celle-ci sera validée.',
                        });
                    }
                }
                if (configForNotif.notifications_commandes_observateur_validation) {
                    for (const personne of observateurs) {
                        await fonctionsMail.registerToMailQueue({
                            typeMail: 'commandeNotif',
                            idObject: idCommande,
                            idPersonne: personne.idPersonne,
                            otherSubject: 'Validation demandée',
                            otherContent:
                                'Pour information, la commande dont vous êtes observateur a été soumise à validation.',
                        });
                    }
                }
                break;

            case 3:
                logger.debug(
                    'Envoi de notifications pour la commande ' +
                        idCommande +
                        ' qui passe au statut 3',
                );
                if (configForNotif.notifications_commandes_demandeur_validationOK) {
                    for (const personne of demandeurs) {
                        await fonctionsMail.registerToMailQueue({
                            typeMail: 'commandeNotif',
                            idObject: idCommande,
                            idPersonne: personne.idPersonne,
                            otherSubject: 'Commande validée',
                            otherContent:
                                "La commande dont vous êtes le demandeur a été validée. Elle est désormais entre les mains des personnes affectées à son traitement afin qu'elle soit passée chez le fournisseur.",
                        });
                    }
                }
                if (configForNotif.notifications_commandes_valideur_validationOK) {
                    for (const personne of valideurs) {
                        await fonctionsMail.registerToMailQueue({
                            typeMail: 'commandeNotif',
                            idObject: idCommande,
                            idPersonne: personne.idPersonne,
                            otherSubject: 'Commande validée',
                            otherContent:
                                'La commande dont vous êtes le valideur a bien été validée.',
                        });
                    }
                }
                if (configForNotif.notifications_commandes_affectee_validationOK) {
                    for (const personne of affectees) {
                        await fonctionsMail.registerToMailQueue({
                            typeMail: 'commandeNotif',
                            idObject: idCommande,
                            idPersonne: personne.idPersonne,
                            otherSubject: 'Commande validée',
                            otherContent:
                                'La commande qui vous est affectée a été validée. Elle est désormais entre vos main pour être passée auprès du fournisseur.',
                        });
                    }
                }
                if (configForNotif.notifications_commandes_observateur_validationOK) {
                    for (const personne of observateurs) {
                        await fonctionsMail.registerToMailQueue({
                            typeMail: 'commandeNotif',
                            idObject: idCommande,
                            idPersonne: personne.idPersonne,
                            otherSubject: 'Commande validée',
                            otherContent:
                                'Pour information, la commande dont vous êtes observateur a été validée.',
                        });
                    }
                }
                break;

            case 4:
                logger.debug(
                    'Envoi de notifications pour la commande ' +
                        idCommande +
                        ' qui passe au statut 4',
                );
                if (configForNotif.notifications_commandes_demandeur_passee) {
                    for (const personne of demandeurs) {
                        await fonctionsMail.registerToMailQueue({
                            typeMail: 'commandeNotif',
                            idObject: idCommande,
                            idPersonne: personne.idPersonne,
                            otherSubject: 'Commande passée',
                            otherContent:
                                'La commande dont vous êtes le demandeur a été passée auprès du fournisseur et est désormais en attente de livraison.',
                        });
                    }
                }
                if (configForNotif.notifications_commandes_valideur_passee) {
                    for (const personne of valideurs) {
                        await fonctionsMail.registerToMailQueue({
                            typeMail: 'commandeNotif',
                            idObject: idCommande,
                            idPersonne: personne.idPersonne,
                            otherSubject: 'Commande passée',
                            otherContent:
                                'La commande dont vous êtes le valideur a été passée auprès du fournisseur et est désormais en attente de livraison.',
                        });
                    }
                }
                if (configForNotif.notifications_commandes_affectee_passee) {
                    for (const personne of affectees) {
                        await fonctionsMail.registerToMailQueue({
                            typeMail: 'commandeNotif',
                            idObject: idCommande,
                            idPersonne: personne.idPersonne,
                            otherSubject: 'Commande passée',
                            otherContent:
                                'La commande qui vous est affectée a été passée auprès du fournisseur et est désormais en attente de livraison.',
                        });
                    }
                }
                if (configForNotif.notifications_commandes_observateur_passee) {
                    for (const personne of observateurs) {
                        await fonctionsMail.registerToMailQueue({
                            typeMail: 'commandeNotif',
                            idObject: idCommande,
                            idPersonne: personne.idPersonne,
                            otherSubject: 'Commande passée',
                            otherContent:
                                'Pour information, la commande dont vous êtes observateur a été passée auprès du fournisseur et est désormais en attente de livraison.',
                        });
                    }
                }
                if (configForNotif.notifications_commandes_valideur_centreCout) {
                    for (const personne of responsablesCentreCouts) {
                        await fonctionsMail.registerToMailQueue({
                            typeMail: 'commandeNotif',
                            idObject: idCommande,
                            idPersonne: personne.idPersonne,
                            otherSubject: "Intégration d'une commande au centre de couts",
                            otherContent:
                                "Une commande rattachée à l'un de vos centres de couts vient d'être passée auprès du fournisseur. Dès à présent et dès que celle-ci aura été payée au fournisseur, nous vous invitons à l'intégrer dans le livre de comptes de votre centre de couts.",
                        });
                    }
                }
                break;

            case 5:
                logger.debug(
                    'Envoi de notifications pour la commande ' +
                        idCommande +
                        ' qui passe au statut 5',
                );
                if (savHistorique) {
                    if (configForNotif.notifications_commandes_demandeur_savOK) {
                        for (const personne of demandeurs) {
                            await fonctionsMail.registerToMailQueue({
                                typeMail: 'commandeNotif',
                                idObject: idCommande,
                                idPersonne: personne.idPersonne,
                                otherSubject: 'Fin du SAV',
                                otherContent:
                                    'La commande dont vous êtes le demandeur a terminé son traitement SAV et est passée à un stade de livraison acceptée. Elle doit maintenant être intégrée au stock.',
                            });
                        }
                    }
                    if (configForNotif.notifications_commandes_valideur_savOK) {
                        for (const personne of valideurs) {
                            await fonctionsMail.registerToMailQueue({
                                typeMail: 'commandeNotif',
                                idObject: idCommande,
                                idPersonne: personne.idPersonne,
                                otherSubject: 'Fin du SAV',
                                otherContent:
                                    'La commande dont vous êtes le valideur a terminé son traitement SAV et est passée à un stade de livraison acceptée. Elle doit maintenant être intégrée au stock.',
                            });
                        }
                    }
                    if (configForNotif.notifications_commandes_affectee_savOK) {
                        for (const personne of affectees) {
                            await fonctionsMail.registerToMailQueue({
                                typeMail: 'commandeNotif',
                                idObject: idCommande,
                                idPersonne: personne.idPersonne,
                                otherSubject: 'Fin du SAV',
                                otherContent:
                                    "La commande qui vous est affectée a terminé son traitement SAV et est passée à un stade de livraison acceptée. Vous devez maintenance l'intégrer au stock.",
                            });
                        }
                    }
                    if (configForNotif.notifications_commandes_observateur_savOK) {
                        for (const personne of observateurs) {
                            await fonctionsMail.registerToMailQueue({
                                typeMail: 'commandeNotif',
                                idObject: idCommande,
                                idPersonne: personne.idPersonne,
                                otherSubject: 'Fin du SAV',
                                otherContent:
                                    'Pour information, la commande dont vous êtes observateur a terminé son traitement SAV et est passée à un stade de livraison acceptée. Elle doit maintenant être intégrée au stock.',
                            });
                        }
                    }
                } else {
                    if (configForNotif.notifications_commandes_demandeur_livraisonOK) {
                        for (const personne of demandeurs) {
                            await fonctionsMail.registerToMailQueue({
                                typeMail: 'commandeNotif',
                                idObject: idCommande,
                                idPersonne: personne.idPersonne,
                                otherSubject: 'Livraison OK',
                                otherContent:
                                    'La commande dont vous êtes le demandeur a été livrée correctement sans déclenchement de SAV. Elle doit maintenant être intégrée au stock.',
                            });
                        }
                    }
                    if (configForNotif.notifications_commandes_valideur_livraisonOK) {
                        for (const personne of valideurs) {
                            await fonctionsMail.registerToMailQueue({
                                typeMail: 'commandeNotif',
                                idObject: idCommande,
                                idPersonne: personne.idPersonne,
                                otherSubject: 'Livraison OK',
                                otherContent:
                                    'La commande dont vous êtes le valideur a été livrée correctement sans déclenchement de SAV. Elle doit maintenant être intégrée au stock.',
                            });
                        }
                    }
                    if (configForNotif.notifications_commandes_affectee_livraisonOK) {
                        for (const personne of affectees) {
                            await fonctionsMail.registerToMailQueue({
                                typeMail: 'commandeNotif',
                                idObject: idCommande,
                                idPersonne: personne.idPersonne,
                                otherSubject: 'Livraison OK',
                                otherContent:
                                    "La commande qui vous est affectée a été livrée correctement sans déclenchement de SAV. Vous devez maintenance l'intégrer au stock.",
                            });
                        }
                    }
                    if (configForNotif.notifications_commandes_observateur_livraisonOK) {
                        for (const personne of observateurs) {
                            await fonctionsMail.registerToMailQueue({
                                typeMail: 'commandeNotif',
                                idObject: idCommande,
                                idPersonne: personne.idPersonne,
                                otherSubject: 'Livraison OK',
                                otherContent:
                                    'Pour information, la commande dont vous êtes observateur a été livrée correctement sans déclenchement de SAV. Elle doit maintenant être intégrée au stock.',
                            });
                        }
                    }
                }
                break;

            case 6:
                logger.debug(
                    'Envoi de notifications pour la commande ' +
                        idCommande +
                        ' qui passe au statut 6',
                );
                if (configForNotif.notifications_commandes_demandeur_livraisonNOK) {
                    for (const personne of demandeurs) {
                        await fonctionsMail.registerToMailQueue({
                            typeMail: 'commandeNotif',
                            idObject: idCommande,
                            idPersonne: personne.idPersonne,
                            otherSubject: 'Livraison défaillante - Engagement SAV',
                            otherContent:
                                'La commande dont vous êtes le demandeur a été livrée avec un défaut nécessitant une démarche SAV.',
                        });
                    }
                }
                if (configForNotif.notifications_commandes_valideur_livraisonNOK) {
                    for (const personne of valideurs) {
                        await fonctionsMail.registerToMailQueue({
                            typeMail: 'commandeNotif',
                            idObject: idCommande,
                            idPersonne: personne.idPersonne,
                            otherSubject: 'Livraison défaillante - Engagement SAV',
                            otherContent:
                                'La commande dont vous êtes le valideur a été livrée avec un défaut nécessitant une démarche SAV.',
                        });
                    }
                }
                if (configForNotif.notifications_commandes_affectee_livraisonNOK) {
                    for (const personne of affectees) {
                        await fonctionsMail.registerToMailQueue({
                            typeMail: 'commandeNotif',
                            idObject: idCommande,
                            idPersonne: personne.idPersonne,
                            otherSubject: 'Livraison défaillante - Engagement SAV',
                            otherContent:
                                'La commande qui vous est affectée a été livrée avec un défaut nécessitant une démarche SAV. Le suivi du SAV est a effecté dans le champ des commentaires de livraison.',
                        });
                    }
                }
                if (configForNotif.notifications_commandes_observateur_livraisonNOK) {
                    for (const personne of observateurs) {
                        await fonctionsMail.registerToMailQueue({
                            typeMail: 'commandeNotif',
                            idObject: idCommande,
                            idPersonne: personne.idPersonne,
                            otherSubject: 'Livraison défaillante - Engagement SAV',
                            otherContent:
                                'Pour information, la commande dont vous êtes observateur a été livrée avec un défaut nécessitant une démarche SAV.',
                        });
                    }
                }
                break;

            case 7:
                logger.debug(
                    'Envoi de notifications pour la commande ' +
                        idCommande +
                        ' qui passe au statut 7',
                );
                if (configForNotif.notifications_commandes_demandeur_cloture) {
                    for (const personne of demandeurs) {
                        await fonctionsMail.registerToMailQueue({
                            typeMail: 'commandeNotif',
                            idObject: idCommande,
                            idPersonne: personne.idPersonne,
                            otherSubject: 'Commande cloturée',
                            otherContent:
                                'La commande dont vous êtes le demandeur a été cloturée. Son traitement prend donc fin.',
                        });
                    }
                }
                if (configForNotif.notifications_commandes_valideur_cloture) {
                    for (const personne of valideurs) {
                        await fonctionsMail.registerToMailQueue({
                            typeMail: 'commandeNotif',
                            idObject: idCommande,
                            idPersonne: personne.idPersonne,
                            otherSubject: 'Commande cloturée',
                            otherContent:
                                'La commande dont vous êtes le valideur a été cloturée. Son traitement prend donc fin.',
                        });
                    }
                }
                if (configForNotif.notifications_commandes_affectee_cloture) {
                    for (const personne of affectees) {
                        await fonctionsMail.registerToMailQueue({
                            typeMail: 'commandeNotif',
                            idObject: idCommande,
                            idPersonne: personne.idPersonne,
                            otherSubject: 'Commande cloturée',
                            otherContent:
                                'La commande qui vous est affectée a été cloturée. Son traitement prend donc fin.',
                        });
                    }
                }
                if (configForNotif.notifications_commandes_observateur_cloture) {
                    for (const personne of observateurs) {
                        await fonctionsMail.registerToMailQueue({
                            typeMail: 'commandeNotif',
                            idObject: idCommande,
                            idPersonne: personne.idPersonne,
                            otherSubject: 'Commande cloturée',
                            otherContent:
                                'Pour information, la commande dont vous êtes observateur a été cloturée. Son traitement prend donc fin.',
                        });
                    }
                }
                break;

            case 8:
                logger.debug(
                    'Envoi de notifications pour la commande ' +
                        idCommande +
                        ' qui passe au statut 8',
                );
                if (configForNotif.notifications_commandes_demandeur_abandon) {
                    for (const personne of demandeurs) {
                        await fonctionsMail.registerToMailQueue({
                            typeMail: 'commandeNotif',
                            idObject: idCommande,
                            idPersonne: personne.idPersonne,
                            otherSubject: 'Commande abandonnée',
                            otherContent:
                                'La commande dont vous êtes le demandeur a été abandonnée. Son traitement prend donc fin sans aucune autre action nécessaire.',
                        });
                    }
                }
                if (configForNotif.notifications_commandes_valideur_abandon) {
                    for (const personne of valideurs) {
                        await fonctionsMail.registerToMailQueue({
                            typeMail: 'commandeNotif',
                            idObject: idCommande,
                            idPersonne: personne.idPersonne,
                            otherSubject: 'Commande abandonnée',
                            otherContent:
                                'La commande dont vous êtes le valideur a été abandonnée. Son traitement prend donc fin sans aucune autre action nécessaire.',
                        });
                    }
                }
                if (configForNotif.notifications_commandes_affectee_abandon) {
                    for (const personne of affectees) {
                        await fonctionsMail.registerToMailQueue({
                            typeMail: 'commandeNotif',
                            idObject: idCommande,
                            idPersonne: personne.idPersonne,
                            otherSubject: 'Commande abandonnée',
                            otherContent:
                                'La commande qui vous est affectée a été abandonnée. Son traitement prend donc fin sans aucune autre action nécessaire.',
                        });
                    }
                }
                if (configForNotif.notifications_commandes_observateur_abandon) {
                    for (const personne of observateurs) {
                        await fonctionsMail.registerToMailQueue({
                            typeMail: 'commandeNotif',
                            idObject: idCommande,
                            idPersonne: personne.idPersonne,
                            otherSubject: 'Commande abandonnée',
                            otherContent:
                                'Pour information, la commande dont vous êtes observateur a été abandonnée. Son traitement prend donc fin sans aucune autre action nécessaire.',
                        });
                    }
                }
                break;

            default:
                break;
        }
    } catch (error) {
        logger.error(error);
    }
};

const ajouterCommentaireTimeLineCommande = async (idCommande, commentaire, idComIcon) => {
    try {
        await db.query(
            `
            INSERT INTO
                COMMANDES_TIMELINE
            SET
                idCommande = :idCommande,
                detailsEvtCommande = :commentaire,
                idComIcon = :idComIcon,
                dateEvtCommande = CURRENT_TIMESTAMP
            ;
        `,
            {
                idCommande: idCommande || null,
                commentaire: commentaire || null,
                idComIcon: idComIcon || null,
            },
        );
    } catch (error) {
        logger.error(error);
    }
};

const calculerTotalCentreDeCouts = async (idCentreDeCout) => {
    try {
        await db.query(
            `
            UPDATE
                CENTRE_COUTS
            SET
                soldeActuel = IFNULL((
                    SELECT
                        SUM(CAST(IFNULL(montantEntrant,0) - IFNULL(montantSortant,0) AS DECIMAL(10,2)))
                    FROM
                        CENTRE_COUTS_OPERATIONS c
                    WHERE
                        idCentreDeCout = :idCentreDeCout
                ),0)
            WHERE
                idCentreDeCout = :idCentreDeCout
        `,
            {
                idCentreDeCout: idCentreDeCout,
            },
        );
    } catch (error) {
        logger.error(error);
    }
};

const calculerTousTotauxCentreDeCouts = async () => {
    try {
        let getAllCentres = await db.query(`
            SELECT
                idCentreDeCout
            FROM
                CENTRE_COUTS
        `);
        for (const centre of getAllCentres) {
            await calculerTotalCentreDeCouts(centre.idCentreDeCout);
        }
    } catch (error) {
        logger.error(error);
    }
};

const checkGestionnaireStatut = (centreDeCout, gestionnaire) => {
    try {
        let estActif = true;

        if (centreDeCout.statutOuverture != '1 - Ouvert' && gestionnaire.validerClos != true) {
            estActif = false;
        }

        if (centreDeCout.soldeActuel < 0 && gestionnaire.depasseBudget != true) {
            estActif = false;
        }
        return estActif;
    } catch (error) {
        logger.log(error);
    }
};

module.exports = {
    calculerTotalCommande,
    calculerTousTotauxCommandes,
    getValideurs,
    verificationContraintesCmd,
    verificationAvantChangementEtatCmd,
    envoyerNotifAuChangementStatutCommande,
    ajouterCommentaireTimeLineCommande,
    calculerTotalCentreDeCouts,
    calculerTousTotauxCentreDeCouts,
    checkGestionnaireStatut,
};
