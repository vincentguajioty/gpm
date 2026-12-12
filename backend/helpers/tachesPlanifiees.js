// Tâches planifiées : conditions de notification, file des notifications journalières, dossier temporaire,
// notifications des tenues
const db = require('../db');
const logger = require('../winstonLogger');
const fonctionsMail = require('./fonctionsMail');
const dayjs = require('dayjs');

const notificationsMAJpersonne = async () => {
    try {
        logger.info(
            'Début de la mise à jour des conditions de notification dans la table des personnes.',
        );

        const personnes = await db.query(`
            SELECT
                p.idPersonne,
                MAX(actifCeJour) as actifCeJour
            FROM
                PERSONNE_REFERENTE p
                LEFT OUTER JOIN NOTIFICATIONS_ABONNEMENTS n ON p.idPersonne = n.idPersonne
                LEFT OUTER JOIN NOTIFICATIONS_CONDITIONS c ON n.idCondition = c.idCondition
            GROUP BY
                p.idPersonne
        `);

        for (const personne of personnes) {
            await db.query(
                `
            UPDATE
                PERSONNE_REFERENTE
            SET
                notifications_abo_cejour = :actifCeJour
            WHERE
                idPersonne = :idPersonne
            `,
                {
                    actifCeJour:
                        personne.actifCeJour && personne.actifCeJour == true ? true : false,
                    idPersonne: personne.idPersonne,
                },
            );
        }

        logger.info(
            'Fin de la mise à jour des conditions de notification dans la table des personnes.',
        );
    } catch (error) {
        logger.error(error);
    }
};

const notificationsConditionsMAJ = async () => {
    try {
        logger.info('Début de la mise à jour de la table des conditions de notification.');

        const currentDate = new Date();

        await db.query(`
            UPDATE NOTIFICATIONS_CONDITIONS SET actifCeJour = 0;
        `);

        await db.query(`
            UPDATE NOTIFICATIONS_CONDITIONS SET actifCeJour = 1 WHERE idCondition = 1;
        `);

        await db.query(
            `
            UPDATE
                NOTIFICATIONS_CONDITIONS
            SET
                actifCeJour = 1
            WHERE
                codeCondition = :numJour
                OR
                UPPER(codeCondition) = UPPER(:nomJour)
        `,
            {
                numJour: dayjs(currentDate).format('D'),
                nomJour: dayjs(currentDate).format('dddd'),
            },
        );

        logger.info('Fin de la mise à jour de la table des conditions de notification.');
    } catch (error) {
        logger.error(error);
    }
};

const queueNotificationJournaliere = async () => {
    try {
        const getUsersToNotify = await db.query(`
            SELECT
                idPersonne
            FROM
                VIEW_HABILITATIONS
            WHERE
                notifications_abo_cejour = true
                AND
                notifications = true
                AND
                mailPersonne IS NOT NULL
                AND
                mailPersonne <> ""
        `);
        for (const personne of getUsersToNotify) {
            await fonctionsMail.registerToMailQueue({
                typeMail: 'notifJournaliere',
                idPersonne: personne.idPersonne,
            });
        }
    } catch (error) {
        logger.error(error);
    }
};

const cleanTempFolder = () => {
    try {
        const fs = require('fs');
        const path = require('path');

        const directory = 'temp';

        fs.readdir(directory, (err, files) => {
            if (err) throw err;

            for (const file of files) {
                if (file != 'do_not_delete.txt') {
                    fs.unlink(path.join(directory, file), (err) => {
                        if (err) throw err;
                    });
                }
            }
        });
    } catch (error) {
        logger.error(error);
    }
};

const envoyerNotificationsTenuesBenevoles = async () => {
    try {
        /* --- Récupérer état des lieux --- */
        let personnesUnitaires = await db.query(`
            SELECT DISTINCT
                nomPrenomExterne as nomPrenom,
                mailExterne as mailPersonne
            FROM
                VIEW_TENUES_AFFECTATION
            WHERE
                nomPrenomExterne IS NOT NULL
                AND
                notifPersonne = true
                AND
                mailExterne IS NOT NULL
        ;`);

        for (const personne of personnesUnitaires) {
            let affectations = await db.query(
                `
                SELECT
                    *
                FROM
                    VIEW_TENUES_AFFECTATION
                WHERE
                    notifPersonne = true
                    AND
                    nomPrenomExterne = :nomPrenomExterne
                    AND
                    mailExterne = :mailExterne
            ;`,
                {
                    nomPrenomExterne: personne.nomPrenom,
                    mailExterne: personne.mailPersonne,
                },
            );
            personne.affectations = affectations;
        }

        /* --- Envoi des affectations faites à J-1 --- */
        let yesterday = new Date();
        yesterday = dayjs(yesterday.setDate(yesterday.getDate() - 1)).format('YYYY-MM-DD');

        let affectationsFaites = [];
        for (const obj of personnesUnitaires) {
            let toBeKept = false;
            let newSubArray = [];
            for (const subObj of obj.affectations) {
                let date = dayjs(new Date(subObj.dateAffectation)).format('YYYY-MM-DD');
                date == yesterday ? (toBeKept = true) : null;
                date == yesterday ? newSubArray.push(subObj) : null;
            }

            obj.affectations = newSubArray;

            toBeKept ? affectationsFaites.push(obj) : null;
        }

        for (const affectation of affectationsFaites) {
            let tableau = `
                <table width="100%" border="1" cellspacing="0" cellpadding="0" style="mso-table-lspace:0pt;mso-table-rspace:0pt;border-collapse:collapse;border-spacing:0px" role="presentation">
                    <thead>
                        <tr>
                            <th>Item</th>
                            <th>Taille</th>
                            <th>Affecté le</th>
                            <th>Retour prévu le</th>
                        </tr>
                    </thead>
                    <tbody>`;

            for (const item of affectation.affectations) {
                tableau +=
                    `
                            <tr>
                                <td>` +
                    (item.libelleMateriel != null ? item.libelleMateriel : '') +
                    `</td>
                                <td>` +
                    (item.taille != null ? item.taille : '') +
                    `</td>
                                <td>` +
                    (item.dateAffectation != null
                        ? dayjs(item.dateAffectation).format('DD/MM/YYYY')
                        : '') +
                    `</td>
                                <td>` +
                    (item.dateRetour != null ? dayjs(item.dateRetour).format('DD/MM/YYYY') : '') +
                    `</td>
                            </tr>
                        `;
            }

            tableau += `</tobdy
                </table>
            `;

            await fonctionsMail.registerToMailQueue({
                typeMail: 'tenuesAffectation',
                idObject: null,
                idPersonne: null,
                otherMail: affectation.mailPersonne,
                otherSubject: null,
                otherContent: tableau,
            });
        }

        /* --- Envoi des expirations qui arrivent à J, J+1, J+2 --- */
        let today = new Date();
        today = dayjs(today).format('YYYY-MM-DD');
        let todayPlusTwo = new Date();
        todayPlusTwo = dayjs(todayPlusTwo.setDate(todayPlusTwo.getDate() + 2)).format('YYYY-MM-DD');

        let expirationsDeuxJours = [];
        for (const obj of personnesUnitaires) {
            let toBeKept = false;
            let newSubArray = [];
            for (const subObj of obj.affectations) {
                let date = dayjs(new Date(subObj.dateRetour)).format('YYYY-MM-DD');
                subObj.dateRetour != null && date >= today && date <= todayPlusTwo
                    ? (toBeKept = true)
                    : null;
                subObj.dateRetour != null && date >= today && date <= todayPlusTwo
                    ? newSubArray.push(subObj)
                    : null;
            }

            obj.affectations = newSubArray;

            toBeKept ? expirationsDeuxJours.push(obj) : null;
        }

        for (const affectation of expirationsDeuxJours) {
            let tableau = `
                <table width="100%" border="1" cellspacing="0" cellpadding="0" style="mso-table-lspace:0pt;mso-table-rspace:0pt;border-collapse:collapse;border-spacing:0px" role="presentation">
                    <thead>
                        <tr>
                            <th>Item</th>
                            <th>Taille</th>
                            <th>Affecté le</th>
                            <th>Retour prévu le</th>
                        </tr>
                    </thead>
                    <tbody>`;

            for (const item of affectation.affectations) {
                tableau +=
                    `
                            <tr>
                                <td>` +
                    (item.libelleMateriel != null ? item.libelleMateriel : '') +
                    `</td>
                                <td>` +
                    (item.taille != null ? item.taille : '') +
                    `</td>
                                <td>` +
                    (item.dateAffectation != null
                        ? dayjs(item.dateAffectation).format('DD/MM/YYYY')
                        : '') +
                    `</td>
                                <td>` +
                    (item.dateRetour != null ? dayjs(item.dateRetour).format('DD/MM/YYYY') : '') +
                    `</td>
                            </tr>
                        `;
            }

            tableau += `</tobdy
                </table>
            `;

            await fonctionsMail.registerToMailQueue({
                typeMail: 'tenuesRetourAnticipation',
                idObject: null,
                idPersonne: null,
                otherMail: affectation.mailPersonne,
                otherSubject: null,
                otherContent: tableau,
            });
        }

        /* --- Le lundi uniquement, envoi des expirations passées --- */
        if (dayjs(new Date()).format('dddd') == 'Monday') {
            let rappelsExpires = [];
            for (const obj of personnesUnitaires) {
                let toBeKept = false;
                let newSubArray = [];
                for (const subObj of obj.affectations) {
                    let date = dayjs(new Date(subObj.dateRetour)).format('YYYY-MM-DD');
                    subObj.dateRetour != null && date > today ? (toBeKept = true) : null;
                    subObj.dateRetour != null && date > today ? newSubArray.push(subObj) : null;
                }

                obj.affectations = newSubArray;

                toBeKept ? rappelsExpires.push(obj) : null;

                for (const affectation of rappelsExpires) {
                    let tableau = `
                        <table width="100%" border="1" cellspacing="0" cellpadding="0" style="mso-table-lspace:0pt;mso-table-rspace:0pt;border-collapse:collapse;border-spacing:0px" role="presentation">
                            <thead>
                                <tr>
                                    <th>Item</th>
                                    <th>Taille</th>
                                    <th>Affecté le</th>
                                    <th>Retour prévu le</th>
                                </tr>
                            </thead>
                            <tbody>`;

                    for (const item of affectation.affectations) {
                        tableau +=
                            `
                                    <tr>
                                        <td>` +
                            (item.libelleMateriel != null ? item.libelleMateriel : '') +
                            `</td>
                                        <td>` +
                            (item.taille != null ? item.taille : '') +
                            `</td>
                                        <td>` +
                            (item.dateAffectation != null
                                ? dayjs(item.dateAffectation).format('DD/MM/YYYY')
                                : '') +
                            `</td>
                                        <td>` +
                            (item.dateRetour != null
                                ? dayjs(item.dateRetour).format('DD/MM/YYYY')
                                : '') +
                            `</td>
                                    </tr>
                                `;
                    }

                    tableau += `</tobdy
                        </table>
                    `;

                    await fonctionsMail.registerToMailQueue({
                        typeMail: 'tenuesRetourRetard',
                        idObject: null,
                        idPersonne: null,
                        otherMail: affectation.mailPersonne,
                        otherSubject: null,
                        otherContent: tableau,
                    });
                }
            }
        }
    } catch (error) {
        logger.error(error);
    }
};

module.exports = {
    notificationsMAJpersonne,
    notificationsConditionsMAJ,
    queueNotificationJournaliere,
    cleanTempFolder,
    envoyerNotificationsTenuesBenevoles,
};
