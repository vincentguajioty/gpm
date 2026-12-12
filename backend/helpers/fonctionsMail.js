// File d'envoi des mails : inscription, envoi périodique (chaque mail est rédigé par son module : mailsUtilisateurs,
// mailsAlertes, mailsTenues), purge
const db = require('../db');
const logger = require('../winstonLogger');
const {
    autoResetPwd,
    commandeNotif,
    contactDev,
    mailDeGroupe,
    notifJournaliere,
    resetPassword,
} = require('./mailsUtilisateurs');
const {
    alerteBenevolesLot,
    alerteBenevolesVHF,
    alerteBenevolesVehicule,
    confirmationAlerteLot,
    confirmationAlerteVHF,
    confirmationAlerteVehicule,
    finDeclarationConso,
} = require('./mailsAlertes');
const {
    acceptationDemandePretTenue,
    acceptationDemandeRemplacementTenue,
    authentTenuesPublic,
    benevoleDemandePretTenue,
    benevoleDemandeRemplacementTenue,
    confirmationDemandeRemplacementTenue,
    etatDesPretsPublicsTenue,
    rejetDemandePretTenue,
    rejetDemandeRemplacementTenue,
    tenuesAffectation,
    tenuesRetourAnticipation,
    tenuesRetourRetard,
} = require('./mailsTenues');

const sendMailQueue = async () => {
    try {
        await db.query(
            `
            UPDATE
                MAIL_QUEUE
            SET
                abordSend = CURRENT_TIMESTAMP
            WHERE
                abordSend IS NULL
                AND
                successSend IS NULL
                AND
                retryCounter >= :MAX_RETRY
        ;`,
            {
                MAX_RETRY: process.env.MAX_RETRY,
            },
        );

        const mailQueue = await db.query(`
            SELECT
                *
            FROM
                MAIL_QUEUE
            WHERE
                abordSend IS NULL
                AND
                successSend IS NULL
        ;`);
        for (const mailNeeded of mailQueue) {
            let successCheck;
            switch (mailNeeded.typeMail) {
                case 'autoResetPwd':
                    successCheck = await autoResetPwd(mailNeeded);
                    break;

                case 'resetPassword':
                    successCheck = await resetPassword(mailNeeded);
                    break;

                case 'confirmationAlerteLot':
                    successCheck = await confirmationAlerteLot(mailNeeded);
                    break;

                case 'alerteBenevolesLot':
                    successCheck = await alerteBenevolesLot(mailNeeded);
                    break;

                case 'confirmationAlerteVehicule':
                    successCheck = await confirmationAlerteVehicule(mailNeeded);
                    break;

                case 'alerteBenevolesVehicule':
                    successCheck = await alerteBenevolesVehicule(mailNeeded);
                    break;

                case 'confirmationAlerteVHF':
                    successCheck = await confirmationAlerteVHF(mailNeeded);
                    break;

                case 'alerteBenevolesVHF':
                    successCheck = await alerteBenevolesVHF(mailNeeded);
                    break;

                case 'finDeclarationConso':
                    successCheck = await finDeclarationConso(mailNeeded);
                    break;

                case 'notifJournaliere':
                    successCheck = await notifJournaliere(mailNeeded);
                    break;

                case 'contactDev':
                    successCheck = await contactDev(mailNeeded);
                    break;

                case 'mailDeGroupe':
                    successCheck = await mailDeGroupe(mailNeeded);
                    break;

                case 'commandeNotif':
                    successCheck = await commandeNotif(mailNeeded);
                    break;

                case 'tenuesAffectation':
                    successCheck = await tenuesAffectation(mailNeeded);
                    break;

                case 'tenuesRetourAnticipation':
                    successCheck = await tenuesRetourAnticipation(mailNeeded);
                    break;

                case 'tenuesRetourRetard':
                    successCheck = await tenuesRetourRetard(mailNeeded);
                    break;

                case 'authentTenuesPublic':
                    successCheck = await authentTenuesPublic(mailNeeded);
                    break;

                case 'confirmationDemandeRemplacementTenue':
                    successCheck = await confirmationDemandeRemplacementTenue(mailNeeded);
                    break;

                case 'benevoleDemandeRemplacementTenue':
                    successCheck = await benevoleDemandeRemplacementTenue(mailNeeded);
                    break;

                case 'acceptationDemandeRemplacementTenue':
                    successCheck = await acceptationDemandeRemplacementTenue(mailNeeded);
                    break;

                case 'rejetDemandeRemplacementTenue':
                    successCheck = await rejetDemandeRemplacementTenue(mailNeeded);
                    break;

                case 'etatDesPretsPublicsTenue':
                    successCheck = await etatDesPretsPublicsTenue(mailNeeded);
                    break;

                case 'benevoleDemandePretTenue':
                    successCheck = await benevoleDemandePretTenue(mailNeeded);
                    break;

                case 'acceptationDemandePretTenue':
                    successCheck = await acceptationDemandePretTenue(mailNeeded);
                    break;

                case 'rejetDemandePretTenue':
                    successCheck = await rejetDemandePretTenue(mailNeeded);
                    break;

                default:
                    logger.warn(
                        'Mail ' +
                            mailNeeded.idMailQueue +
                            " ne peut pas être envoyé pour cause d'erreur dans le type de mail",
                    );
                    successCheck = false;
                    break;
            }

            if (successCheck == true) {
                await db.query(
                    `UPDATE MAIL_QUEUE SET successSend=CURRENT_TIMESTAMP WHERE idMailQueue = :idMailQueue;`,
                    { idMailQueue: mailNeeded.idMailQueue },
                );
            } else {
                await db.query(
                    `UPDATE MAIL_QUEUE SET lastTry=CURRENT_TIMESTAMP, retryCounter = retryCounter + 1 WHERE idMailQueue = :idMailQueue;`,
                    { idMailQueue: mailNeeded.idMailQueue },
                );
            }
        }
    } catch (error) {
        logger.error(error);
    }
};

const registerToMailQueue = async ({
    typeMail,
    idObject,
    idPersonne,
    otherMail,
    otherSubject,
    otherContent,
}) => {
    try {
        await db.query(
            `
            INSERT INTO
                MAIL_QUEUE
            SET
                typeMail = :typeMail,
                idObject = :idObject,
                idPersonne = :idPersonne,
                otherMail = :otherMail,
                otherSubject = :otherSubject,
                otherContent = :otherContent,
                lastTry = null,
                sendRequest = CURRENT_TIMESTAMP,
                successSend = null,
                abordSend = null,
                retryCounter = 0
        ;`,
            {
                typeMail: typeMail || 'ERROR',
                idObject: idObject || null,
                idPersonne: idPersonne || null,
                otherMail: otherMail || null,
                otherSubject: otherSubject || null,
                otherContent: otherContent || null,
            },
        );
    } catch (error) {
        logger.error(error);
    }
};

const clearMailQueue = async () => {
    try {
        await db.query(`
            UPDATE
                MAIL_QUEUE
            SET
                abordSend = CURRENT_TIMESTAMP
            WHERE
                abordSend IS NULL
                AND
                successSend IS NULL
        ;`);
    } catch (error) {
        logger.error(error);
    }
};

module.exports = {
    sendMailQueue,
    registerToMailQueue,
    clearMailQueue,
};
