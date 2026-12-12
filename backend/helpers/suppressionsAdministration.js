// Suppressions : utilisateurs, profils, messages généraux, tâches, types de documents
const db = require('../db');
const logger = require('../winstonLogger');
const comptesUtilisateurs = require('./comptesUtilisateurs');

const annuaireDelete = async (idLogger, idPersonne) => {
    try {
        logger.info("Suppression de l'utilisateur " + idPersonne, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM PERSONNE_REFERENTE WHERE idPersonne = :idPersonne
        ;`,
            {
                idPersonne: idPersonne,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            UPDATE VHF_ALERTES SET idTraitant = Null WHERE idTraitant = :idPersonne
        ;`,
            {
                idPersonne: idPersonne,
            },
        );
        await db.query(
            `
            UPDATE VEHICULES_ALERTES SET idTraitant = Null WHERE idTraitant = :idPersonne
        ;`,
            {
                idPersonne: idPersonne,
            },
        );
        await db.query(
            `
            UPDATE LOTS_ALERTES SET idTraitant = Null WHERE idTraitant = :idPersonne
        ;`,
            {
                idPersonne: idPersonne,
            },
        );

        await db.query(
            `
            UPDATE LOTS_LOTS SET idPersonne = Null WHERE idPersonne = :idPersonne
        ;`,
            {
                idPersonne: idPersonne,
            },
        );

        await db.query(
            `
            UPDATE MESSAGES SET idPersonne = Null WHERE idPersonne = :idPersonne
        ;`,
            {
                idPersonne: idPersonne,
            },
        );

        await db.query(
            `
            UPDATE INVENTAIRES SET idPersonne = Null WHERE idPersonne = :idPersonne
        ;`,
            {
                idPersonne: idPersonne,
            },
        );

        await db.query(
            `
            UPDATE RESERVES_INVENTAIRES SET idPersonne = Null WHERE idPersonne = :idPersonne
        ;`,
            {
                idPersonne: idPersonne,
            },
        );

        await db.query(
            `
            UPDATE VHF_EQUIPEMENTS SET idResponsable = Null WHERE idResponsable = :idPersonne
        ;`,
            {
                idPersonne: idPersonne,
            },
        );

        await db.query(
            `
            UPDATE VEHICULES SET idResponsable = Null WHERE idResponsable = :idPersonne
        ;`,
            {
                idPersonne: idPersonne,
            },
        );

        await db.query(
            `
            UPDATE VEHICULES_MAINTENANCE SET idExecutant = Null WHERE idExecutant = :idPersonne
        ;`,
            {
                idPersonne: idPersonne,
            },
        );

        await db.query(
            `
            UPDATE VEHICULES_DESINFECTIONS SET idExecutant = Null WHERE idExecutant = :idPersonne
        ;`,
            {
                idPersonne: idPersonne,
            },
        );

        await db.query(
            `
            UPDATE VEHICULES_RELEVES SET idPersonne = Null WHERE idPersonne = :idPersonne
        ;`,
            {
                idPersonne: idPersonne,
            },
        );

        await db.query(
            `
            UPDATE VEHICULES_HEALTH SET idPersonne = Null WHERE idPersonne = :idPersonne
        ;`,
            {
                idPersonne: idPersonne,
            },
        );

        await db.query(
            `
            UPDATE CENTRE_COUTS_OPERATIONS SET idPersonne = Null WHERE idPersonne = :idPersonne
        ;`,
            {
                idPersonne: idPersonne,
            },
        );

        await db.query(
            `
            UPDATE CENTRE_COUTS_OPERATIONS SET idPersonne = Null WHERE idPersonne = :idPersonne
        ;`,
            {
                idPersonne: idPersonne,
            },
        );

        await db.query(
            `
            DELETE FROM CENTRE_COUTS_PERSONNES WHERE idPersonne = :idPersonne
        ;`,
            {
                idPersonne: idPersonne,
            },
        );

        await db.query(
            `
            DELETE FROM COMMANDES_AFFECTEES WHERE idAffectee = :idPersonne
        ;`,
            {
                idPersonne: idPersonne,
            },
        );
        await db.query(
            `
            DELETE FROM COMMANDES_OBSERVATEURS WHERE idObservateur = :idPersonne
        ;`,
            {
                idPersonne: idPersonne,
            },
        );
        await db.query(
            `
            DELETE FROM COMMANDES_DEMANDEURS WHERE idDemandeur = :idPersonne
        ;`,
            {
                idPersonne: idPersonne,
            },
        );

        await db.query(
            `
            DELETE FROM TODOLIST_PERSONNES WHERE idExecutant = :idPersonne
        ;`,
            {
                idPersonne: idPersonne,
            },
        );

        await db.query(
            `
            DELETE FROM PROFILS_PERSONNES WHERE idPersonne = :idPersonne
        ;`,
            {
                idPersonne: idPersonne,
            },
        );

        await db.query(
            `
            DELETE FROM NOTIFICATIONS_ABONNEMENTS WHERE idPersonne = :idPersonne
        ;`,
            {
                idPersonne: idPersonne,
            },
        );

        await db.query(
            `
            DELETE FROM RESETPASSWORD WHERE idPersonne = :idPersonne
        ;`,
            {
                idPersonne: idPersonne,
            },
        );

        await comptesUtilisateurs.deconnecterUtilisateur(idPersonne);

        await db.query(
            `
            DELETE FROM MAIL_QUEUE WHERE idPersonne = :idPersonne
        ;`,
            {
                idPersonne: idPersonne,
            },
        );

        await db.query(
            `
            DELETE FROM PERSONNE_REFERENTE WHERE idPersonne = :idPersonne
        ;`,
            {
                idPersonne: idPersonne,
            },
        );

        logger.info("Suppression réussie de l'utilisateur " + idPersonne, { idPersonne: idLogger });
        return true;
    } catch (error) {
        logger.info("Suppression en échec de l'utilisateur " + idPersonne, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

const messagesDelete = async (idLogger, idMessage) => {
    try {
        logger.info('Suppression du message ' + idMessage, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM MESSAGES WHERE idMessage = :idMessage
        ;`,
            {
                idMessage: idMessage,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            DELETE FROM MESSAGES WHERE idMessage = :idMessage
        ;`,
            {
                idMessage: idMessage,
            },
        );

        logger.info('Suppression réussie du message ' + idMessage, { idPersonne: idLogger });
        return true;
    } catch (error) {
        logger.info('Suppression en échec du message ' + idMessage, { idPersonne: idLogger });
        logger.error(error);
        return false;
    }
};

const profilsDelete = async (idLogger, idProfil) => {
    try {
        logger.info('Suppression du profil ' + idProfil, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM PROFILS WHERE idProfil = :idProfil
        ;`,
            {
                idProfil: idProfil,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        let personnesImpactees = await db.query(
            `
            SELECT * FROM PROFILS_PERSONNES WHERE idProfil = :idProfil
        ;`,
            {
                idProfil: idProfil,
            },
        );
        await db.query(
            `
            DELETE FROM PROFILS_PERSONNES WHERE idProfil = :idProfil
        ;`,
            {
                idProfil: idProfil,
            },
        );
        await comptesUtilisateurs.deconnecterProfil(idProfil);
        for (const personne of personnesImpactees) {
            await comptesUtilisateurs.majIndicateursPersonne(personne.idPersonne, true);
            await comptesUtilisateurs.majNotificationsPersonne(personne.idPersonne, true);
            await comptesUtilisateurs.majValideursPersonne(true);
        }

        await db.query(
            `
            DELETE FROM PROFILS WHERE idProfil = :idProfil
        ;`,
            {
                idProfil: idProfil,
            },
        );

        logger.info('Suppression réussie du profil ' + idProfil, { idPersonne: idLogger });
        return true;
    } catch (error) {
        logger.info('Suppression en échec du profil ' + idProfil, { idPersonne: idLogger });
        logger.error(error);
        return false;
    }
};

const todolistDelete = async (idLogger, idTache) => {
    try {
        logger.info('Suppression de la tache ' + idTache, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM TODOLIST WHERE idTache = :idTache
        ;`,
            {
                idTache: idTache,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            DELETE FROM TODOLIST_PERSONNES WHERE idTache = :idTache
        ;`,
            {
                idTache: idTache,
            },
        );

        await db.query(
            `
            DELETE FROM TODOLIST WHERE idTache = :idTache
        ;`,
            {
                idTache: idTache,
            },
        );

        logger.info('Suppression réussie de la tache ' + idTache, { idPersonne: idLogger });
        return true;
    } catch (error) {
        logger.info('Suppression en échec de la tache ' + idTache, { idPersonne: idLogger });
        logger.error(error);
        return false;
    }
};

const typeDocumentsDelete = async (idLogger, idTypeDocument) => {
    try {
        logger.info('Suppression du type de document ' + idTypeDocument, { idPersonne: idLogger });

        let getInitialData = await db.query(
            `
            SELECT * FROM DOCUMENTS_TYPES WHERE idTypeDocument = :idTypeDocument
        ;`,
            {
                idTypeDocument: idTypeDocument,
            },
        );
        logger.info('Sauvegarde avant suppression', {
            idPersonne: idLogger,
            backupBeforeDrop: getInitialData[0],
        });

        await db.query(
            `
            UPDATE DOCUMENTS_CANAL_VHF SET idTypeDocument = Null WHERE idTypeDocument = :idTypeDocument
        ;`,
            {
                idTypeDocument: idTypeDocument,
            },
        );
        await db.query(
            `
            UPDATE DOCUMENTS_CENTRE_COUTS SET idTypeDocument = Null WHERE idTypeDocument = :idTypeDocument
        ;`,
            {
                idTypeDocument: idTypeDocument,
            },
        );
        await db.query(
            `
            UPDATE DOCUMENTS_COMMANDES SET idTypeDocument = Null WHERE idTypeDocument = :idTypeDocument
        ;`,
            {
                idTypeDocument: idTypeDocument,
            },
        );
        await db.query(
            `
            UPDATE DOCUMENTS_VEHICULES SET idTypeDocument = Null WHERE idTypeDocument = :idTypeDocument
        ;`,
            {
                idTypeDocument: idTypeDocument,
            },
        );
        await db.query(
            `
            UPDATE DOCUMENTS_VHF SET idTypeDocument = Null WHERE idTypeDocument = :idTypeDocument
        ;`,
            {
                idTypeDocument: idTypeDocument,
            },
        );
        await db.query(
            `
            UPDATE DOCUMENTS_PLAN_VHF SET idTypeDocument = Null WHERE idTypeDocument = :idTypeDocument
        ;`,
            {
                idTypeDocument: idTypeDocument,
            },
        );

        await db.query(
            `
            DELETE FROM DOCUMENTS_TYPES WHERE idTypeDocument = :idTypeDocument
        ;`,
            {
                idTypeDocument: idTypeDocument,
            },
        );

        logger.info('Suppression réussie du type de document ' + idTypeDocument, {
            idPersonne: idLogger,
        });
        return true;
    } catch (error) {
        logger.info('Suppression en échec du type de document ' + idTypeDocument, {
            idPersonne: idLogger,
        });
        logger.error(error);
        return false;
    }
};

module.exports = {
    annuaireDelete,
    messagesDelete,
    profilsDelete,
    todolistDelete,
    typeDocumentsDelete,
};
