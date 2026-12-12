// Mails aux utilisateurs : mot de passe, contact du développeur, mail de groupe, notification journalière,
// notifications des commandes
const db = require('../db');
const logger = require('../winstonLogger');
const { getTransporter, handlebarOptions, hbs } = require('./mailTransport');

const autoResetPwd = async (requestInfo) => {
    try {
        // use a template file with nodemailer
        let configDB = await db.query(`SELECT * FROM CONFIG;`);
        configDB = configDB[0];

        const transporter = getTransporter();
        transporter.use('compile', hbs(handlebarOptions));

        //get data for the email
        const users = await db.query(
            `
            SELECT
                *
            FROM
                PERSONNE_REFERENTE
            WHERE
                idPersonne = :idPersonne
        `,
            {
                idPersonne: requestInfo.idPersonne,
            },
        );

        const resetQuery = await db.query(
            `
            SELECT
                *
            FROM
                RESETPASSWORD
            WHERE
                idReset = :idReset
        `,
            {
                idReset: requestInfo.idObject,
            },
        );

        //get users and send the mail to each one
        let mailOptions = {};
        let emailErrors = 0;
        for (const personne of users) {
            mailOptions = {
                from: process.env.APP_NAME + ' <' + process.env.SMTP_USER + '>', // sender address
                to: personne.mailPersonne, // list of receivers
                cc: configDB.mailcopy ? configDB.mailserver : null,
                subject:
                    '[' +
                    process.env.APP_NAME +
                    '] Terminer la réinitialisation de votre mot de passe',
                template: 'autoResetPwd', // the name of the template file i.e email.handlebars
                context: {
                    personne: personne,
                    resetQuery: resetQuery[0],
                    appname: process.env.APP_NAME,
                    urlsite: configDB.urlsite,
                },
                list: {
                    unsubscribe: {
                        url:
                            'mailto:' +
                            process.env.SMTP_USER +
                            '?subject=unsubscribe:' +
                            process.env.APP_NAME +
                            '-forUser:' +
                            personne.idUtilisateur,
                        comment: 'Ne plus recevoir de mails',
                    },
                },
            };
            logger.debug({
                to: mailOptions.to,
                subject: mailOptions.subject,
                template: mailOptions.template,
            });

            // trigger the sending of the E-mail
            const sendMailResult = await transporter.sendMail(mailOptions);
            if (sendMailResult.rejected.length == 0) {
                logger.debug(sendMailResult);
            } else {
                logger.error(sendMailResult);
                emailErrors += 1;
            }
        }

        if (emailErrors == 0) {
            return true;
        } else {
            return false;
        }
    } catch (error) {
        logger.error(error);
        return false;
    }
};

const resetPassword = async (requestInfo) => {
    try {
        // use a template file with nodemailer
        let configDB = await db.query(`SELECT * FROM CONFIG;`);
        configDB = configDB[0];

        const transporter = getTransporter();
        transporter.use('compile', hbs(handlebarOptions));

        //get data for the email
        const users = await db.query(
            `
            SELECT
                *
            FROM
                PERSONNE_REFERENTE
            WHERE
                idPersonne = :idPersonne
        `,
            {
                idPersonne: requestInfo.idPersonne,
            },
        );

        //get users and send the mail to each one
        let mailOptions = {};
        let emailErrors = 0;
        for (const personne of users) {
            mailOptions = {
                from: process.env.APP_NAME + ' <' + process.env.SMTP_USER + '>', // sender address
                to: personne.mailPersonne, // list of receivers
                cc: configDB.mailcopy ? configDB.mailserver : null,
                subject: '[' + process.env.APP_NAME + '] Réinitialisation de votre mot de passe',
                template: 'resetPassword', // the name of the template file i.e email.handlebars
                context: {
                    personne: personne,
                    appname: process.env.APP_NAME,
                    urlsite: configDB.urlsite,
                },
                list: {
                    unsubscribe: {
                        url:
                            'mailto:' +
                            process.env.SMTP_USER +
                            '?subject=unsubscribe:' +
                            process.env.APP_NAME +
                            '-forUser:' +
                            personne.idUtilisateur,
                        comment: 'Ne plus recevoir de mails',
                    },
                },
            };
            logger.debug({
                to: mailOptions.to,
                subject: mailOptions.subject,
                template: mailOptions.template,
            });

            // trigger the sending of the E-mail
            const sendMailResult = await transporter.sendMail(mailOptions);
            if (sendMailResult.rejected.length == 0) {
                logger.debug(sendMailResult);
            } else {
                logger.error(sendMailResult);
                emailErrors += 1;
            }
        }

        if (emailErrors == 0) {
            return true;
        } else {
            return false;
        }
    } catch (error) {
        logger.error(error);
        return false;
    }
};

const notifJournaliere = async (requestInfo) => {
    try {
        // use a template file with nodemailer
        let configDB = await db.query(`SELECT * FROM CONFIG;`);
        configDB = configDB[0];

        const transporter = getTransporter();
        transporter.use('compile', hbs(handlebarOptions));

        //get data for the email
        const users = await db.query(
            `
        SELECT
            *
        FROM
            PERSONNE_REFERENTE
        WHERE
            idPersonne = :idPersonne
    `,
            {
                idPersonne: requestInfo.idPersonne,
            },
        );

        //get users and send the mail to each one
        let mailOptions = {};
        let emailErrors = 0;
        for (const personne of users) {
            // notif_lots_manquants
            let lots_manquants = [];
            if (personne.notif_lots_manquants) {
                lots_manquants = await db.query(`
                SELECT
                    l.libelleLot,
                    c.libelleMateriel
                FROM
                    MATERIEL_ELEMENT m
                    LEFT OUTER JOIN MATERIEL_EMPLACEMENT e ON m.idEmplacement=e.idEmplacement
                    LEFT OUTER JOIN MATERIEL_SAC s ON e.idSac = s.idSac
                    LEFT OUTER JOIN LOTS_LOTS l ON s.idLot = l.idLot
                    LEFT OUTER JOIN VIEW_MATERIEL_CATALOGUE_OPE c ON m.idMaterielCatalogue = c.idMaterielCatalogue
                    LEFT OUTER JOIN NOTIFICATIONS_ENABLED notif ON l.idNotificationEnabled = notif.idNotificationEnabled
                WHERE
                    (quantite < quantiteAlerte OR quantite = quantiteAlerte)
                    AND
                    notifiationEnabled = true
            ;`);
            }

            // notif_lots_peremptions
            let lots_peremptions = [];
            if (personne.notif_lots_peremptions) {
                lots_peremptions = await db.query(`
                SELECT
                    l.libelleLot,
                    c.libelleMateriel
                FROM
                    MATERIEL_ELEMENT m
                    LEFT OUTER JOIN MATERIEL_EMPLACEMENT e ON m.idEmplacement=e.idEmplacement
                    LEFT OUTER JOIN MATERIEL_SAC s ON e.idSac = s.idSac
                    LEFT OUTER JOIN LOTS_LOTS l ON s.idLot = l.idLot
                    LEFT OUTER JOIN VIEW_MATERIEL_CATALOGUE_OPE c ON m.idMaterielCatalogue = c.idMaterielCatalogue
                    LEFT OUTER JOIN NOTIFICATIONS_ENABLED notif ON l.idNotificationEnabled = notif.idNotificationEnabled
                WHERE
                    (peremptionNotification < CURRENT_DATE OR peremptionNotification = CURRENT_DATE)
                    AND
                    notifiationEnabled = true
            ;`);
            }

            // notif_lots_inventaires
            let lots_inventaires = [];
            if (personne.notif_lots_inventaires) {
                lots_inventaires = await db.query(`
                SELECT
                    libelleLot
                FROM
                    LOTS_LOTS l
                    LEFT OUTER JOIN NOTIFICATIONS_ENABLED notif ON l.idNotificationEnabled = notif.idNotificationEnabled
                WHERE
                    notifiationEnabled = true
                    AND
                    (frequenceInventaire IS NOT NULL)
                    AND
                    (
                        (DATE_ADD(dateDernierInventaire, INTERVAL frequenceInventaire DAY) < CURRENT_DATE)
                        OR
                        (DATE_ADD(dateDernierInventaire, INTERVAL frequenceInventaire DAY) = CURRENT_DATE)
                    )
            ;`);
            }

            // notif_lots_conformites
            let lots_conformites = [];
            if (personne.notif_lots_conformites) {
                lots_conformites = await db.query(`
                SELECT
                    l.libelleLot
                FROM
                    LOTS_LOTS l
                    LEFT OUTER JOIN NOTIFICATIONS_ENABLED notif ON l.idNotificationEnabled = notif.idNotificationEnabled
                WHERE
                    alerteConfRef = 1
                    AND
                    notifiationEnabled = true
            ;`);
            }

            // notif_reserves_manquants
            let reserves_manquants = [];
            if (personne.notif_reserves_manquants) {
                reserves_manquants = await db.query(`
                SELECT
                    c.libelleConteneur,
                    r.libelleMateriel
                FROM
                    RESERVES_MATERIEL m
                    LEFT OUTER JOIN RESERVES_CONTENEUR c ON m.idConteneur=c.idConteneur
                    LEFT OUTER JOIN VIEW_MATERIEL_CATALOGUE_OPE r ON m.idMaterielCatalogue = r.idMaterielCatalogue
                WHERE
                    quantiteReserve < quantiteAlerteReserve
                    OR
                    quantiteReserve = quantiteAlerteReserve
            ;`);
            }

            // notif_reserves_peremptions
            let reserves_peremptions = [];
            if (personne.notif_reserves_peremptions) {
                reserves_peremptions = await db.query(`
                SELECT
                    c.libelleConteneur,
                    r.libelleMateriel
                FROM
                    RESERVES_MATERIEL m
                    LEFT OUTER JOIN RESERVES_CONTENEUR c ON m.idConteneur=c.idConteneur
                    LEFT OUTER JOIN VIEW_MATERIEL_CATALOGUE_OPE r ON m.idMaterielCatalogue = r.idMaterielCatalogue
                WHERE
                    peremptionNotificationReserve < CURRENT_DATE
                    OR
                    peremptionNotificationReserve = CURRENT_DATE
            ;`);
            }

            // notif_reserves_inventaires
            let reserves_inventaires = [];
            if (personne.notif_reserves_inventaires) {
                reserves_inventaires = await db.query(`
                SELECT
                    libelleConteneur
                FROM
                    RESERVES_CONTENEUR
                WHERE
                    (frequenceInventaire IS NOT NULL)
                    AND
                    (
                        (DATE_ADD(dateDernierInventaire, INTERVAL frequenceInventaire DAY) < CURRENT_DATE)
                        OR
                        (DATE_ADD(dateDernierInventaire, INTERVAL frequenceInventaire DAY) = CURRENT_DATE)
                    )
            ;`);
            }

            // notif_vehicules_desinfections
            let vehicules_desinfections = [];
            if (personne.notif_vehicules_desinfections) {
                vehicules_desinfections = await db.query(`
                SELECT
                    v.libelleVehicule
                FROM
                    VEHICULES v
                    LEFT OUTER JOIN NOTIFICATIONS_ENABLED notif ON v.idNotificationEnabled = notif.idNotificationEnabled
                WHERE
                    notifiationEnabled = true
                    AND 
                    alerteDesinfection = 1
            ;`);
            }

            // notif_vehicules_health
            let vehicules_health = [];
            if (personne.notif_vehicules_health) {
                vehicules_health = await db.query(`
                SELECT
                    v.libelleVehicule
                FROM
                    VEHICULES v
                    LEFT OUTER JOIN NOTIFICATIONS_ENABLED notif ON v.idNotificationEnabled = notif.idNotificationEnabled
                WHERE
                    notifiationEnabled = true
                    AND 
                    alerteMaintenance = 1
            `);
            }

            // notif_tenues_stock
            let tenues_stock = [];
            if (personne.notif_tenues_stock) {
                tenues_stock = await db.query(`
                SELECT
                    libelleMateriel
                FROM
                    TENUES_CATALOGUE c
                    LEFT OUTER JOIN MATERIEL_CATALOGUE cat ON c.idMaterielCatalogue = cat.idMaterielCatalogue
                WHERE
                    stockCatalogueTenue < stockAlerteCatalogueTenue
                    OR
                    stockCatalogueTenue = stockAlerteCatalogueTenue
            ;`);
            }

            // notif_tenues_retours
            let tenues_retours = [];
            if (personne.notif_tenues_retours) {
                tenues_retours = await db.query(`
                SELECT
                    nomPrenomExterne,    
                    libelleMateriel
                FROM
                    VIEW_TENUES_AFFECTATION
                WHERE
                    dateRetour < CURRENT_DATE
                    OR
                    dateRetour = CURRENT_DATE
            ;`);
            }

            let qttAlerte =
                lots_manquants.length +
                lots_peremptions.length +
                lots_inventaires.length +
                lots_conformites.length +
                reserves_manquants.length +
                reserves_peremptions.length +
                reserves_inventaires.length +
                vehicules_desinfections.length +
                vehicules_health.length +
                tenues_stock.length +
                tenues_retours.length;

            if (qttAlerte > 0) {
                mailOptions = {
                    from: process.env.APP_NAME + ' <' + process.env.SMTP_USER + '>', // sender address
                    to: personne.mailPersonne, // list of receivers
                    cc: configDB.mailcopy ? configDB.mailserver : null,
                    subject: '[' + process.env.APP_NAME + '] Bilan journalier ',
                    template: 'notifJournaliere', // the name of the template file i.e email.handlebars
                    context: {
                        personne: personne,
                        appname: process.env.APP_NAME,
                        urlsite: configDB.urlsite,
                        qttAlerte: qttAlerte,
                        lots_manquants: lots_manquants,
                        lots_peremptions: lots_peremptions,
                        lots_inventaires: lots_inventaires,
                        lots_conformites: lots_conformites,
                        reserves_manquants: reserves_manquants,
                        reserves_peremptions: reserves_peremptions,
                        reserves_inventaires: reserves_inventaires,
                        vehicules_desinfections: vehicules_desinfections,
                        vehicules_health: vehicules_health,
                        tenues_stock: tenues_stock,
                        tenues_retours: tenues_retours,
                    },
                    list: {
                        unsubscribe: {
                            url:
                                'mailto:' +
                                process.env.SMTP_USER +
                                '?subject=unsubscribe:' +
                                process.env.APP_NAME +
                                '-forUser:' +
                                personne.idUtilisateur,
                            comment: 'Ne plus recevoir de mails',
                        },
                    },
                };
                logger.debug({
                    to: mailOptions.to,
                    subject: mailOptions.subject,
                    template: mailOptions.template,
                });

                // trigger the sending of the E-mail
                const sendMailResult = await transporter.sendMail(mailOptions);
                if (sendMailResult.rejected.length == 0) {
                    logger.debug(sendMailResult);
                } else {
                    logger.error(sendMailResult);
                    emailErrors += 1;
                }
            }
        }

        if (emailErrors == 0) {
            return true;
        } else {
            return false;
        }
    } catch (error) {
        logger.error(error);
        return false;
    }
};

const contactDev = async (requestInfo) => {
    try {
        // use a template file with nodemailer
        let configDB = await db.query(`SELECT * FROM CONFIG;`);
        configDB = configDB[0];

        const transporter = getTransporter();
        transporter.use('compile', hbs(handlebarOptions));

        //get users and send the mail to each one
        let mailOptions = {};
        let emailErrors = 0;
        mailOptions = {
            from: process.env.APP_NAME + ' <' + process.env.SMTP_USER + '>', // sender address
            to: requestInfo.otherMail, // list of receivers
            cc: configDB.mailcopy ? configDB.mailserver : null,
            subject:
                '[GPM][' + process.env.APP_NAME + '] Contact Developpeur depuis une app cliente',
            template: 'contactDev', // the name of the template file i.e email.handlebars
            context: {
                appname: process.env.APP_NAME,
                urlsite: configDB.urlsite,
                content: requestInfo.otherContent,
            },
            list: {
                unsubscribe: {
                    url:
                        'mailto:' +
                        process.env.SMTP_USER +
                        '?subject=unsubscribe:' +
                        process.env.APP_NAME +
                        '-forUser:0',
                    comment: 'Ne plus recevoir de mails',
                },
            },
        };
        logger.debug({
            to: mailOptions.to,
            subject: mailOptions.subject,
            template: mailOptions.template,
        });

        // trigger the sending of the E-mail
        const sendMailResult = await transporter.sendMail(mailOptions);
        if (sendMailResult.rejected.length == 0) {
            logger.debug(sendMailResult);
        } else {
            logger.error(sendMailResult);
            emailErrors += 1;
        }

        if (emailErrors == 0) {
            return true;
        } else {
            return false;
        }
    } catch (error) {
        logger.error(error);
        return false;
    }
};

const mailDeGroupe = async (requestInfo) => {
    try {
        // use a template file with nodemailer
        let configDB = await db.query(`SELECT * FROM CONFIG;`);
        configDB = configDB[0];

        const transporter = getTransporter();
        transporter.use('compile', hbs(handlebarOptions));

        //get data for the email
        const users = await db.query(
            `
            SELECT
                *
            FROM
                PERSONNE_REFERENTE
            WHERE
                idPersonne = :idPersonne
        `,
            {
                idPersonne: requestInfo.idPersonne,
            },
        );

        //get users and send the mail to each one
        let mailOptions = {};
        let emailErrors = 0;
        for (const personne of users) {
            mailOptions = {
                from: process.env.APP_NAME + ' <' + process.env.SMTP_USER + '>', // sender address
                to: personne.mailPersonne, // list of receivers
                cc: configDB.mailcopy ? configDB.mailserver : null,
                subject:
                    '[' + process.env.APP_NAME + '] Mail de groupe: ' + requestInfo.otherSubject,
                template: 'mailDeGroupe', // the name of the template file i.e email.handlebars
                context: {
                    personne: personne,
                    appname: process.env.APP_NAME,
                    urlsite: configDB.urlsite,
                    otherContent: requestInfo.otherContent,
                },
                list: {
                    unsubscribe: {
                        url:
                            'mailto:' +
                            process.env.SMTP_USER +
                            '?subject=unsubscribe:' +
                            process.env.APP_NAME +
                            '-forUser:' +
                            personne.idUtilisateur,
                        comment: 'Ne plus recevoir de mails',
                    },
                },
            };
            logger.debug({
                to: mailOptions.to,
                subject: mailOptions.subject,
                template: mailOptions.template,
            });

            // trigger the sending of the E-mail
            const sendMailResult = await transporter.sendMail(mailOptions);
            if (sendMailResult.rejected.length == 0) {
                logger.debug(sendMailResult);
            } else {
                logger.error(sendMailResult);
                emailErrors += 1;
            }
        }

        if (emailErrors == 0) {
            return true;
        } else {
            return false;
        }
    } catch (error) {
        logger.error(error);
        return false;
    }
};

const commandeNotif = async (requestInfo) => {
    try {
        // use a template file with nodemailer
        let configDB = await db.query(`SELECT * FROM CONFIG;`);
        configDB = configDB[0];

        const transporter = getTransporter();
        transporter.use('compile', hbs(handlebarOptions));

        //get data for the email
        const users = await db.query(
            `
            SELECT
                *
            FROM
                PERSONNE_REFERENTE
            WHERE
                idPersonne = :idPersonne
        `,
            {
                idPersonne: requestInfo.idPersonne,
            },
        );

        let commande = await db.query(
            `
            SELECT
                c.*,
                f.nomFournisseur,
                couts.libelleCentreDecout
            FROM
                COMMANDES c
                LEFT OUTER JOIN FOURNISSEURS f ON c.idFournisseur = f.idFournisseur
                LEFT OUTER JOIN CENTRE_COUTS couts ON couts.idCentreDeCout = c.idCentreDeCout
            WHERE
                idCommande = :idCommande
        `,
            {
                idCommande: requestInfo.idObject,
            },
        );
        commande = commande[0];

        //get users and send the mail to each one
        let mailOptions = {};
        let emailErrors = 0;
        for (const personne of users) {
            mailOptions = {
                from: process.env.APP_NAME + ' <' + process.env.SMTP_USER + '>', // sender address
                to: personne.mailPersonne, // list of receivers
                cc: configDB.mailcopy ? configDB.mailserver : null,
                subject: '[' + process.env.APP_NAME + '][COMMANDE] ' + requestInfo.otherSubject,
                template: 'commandeNotif', // the name of the template file i.e email.handlebars
                context: {
                    personne: personne,
                    appname: process.env.APP_NAME,
                    urlsite: configDB.urlsite,
                    message: requestInfo.otherContent,
                    commande: commande,
                },
                list: {
                    unsubscribe: {
                        url:
                            'mailto:' +
                            process.env.SMTP_USER +
                            '?subject=unsubscribe:' +
                            process.env.APP_NAME +
                            '-forUser:' +
                            personne.idUtilisateur,
                        comment: 'Ne plus recevoir de mails',
                    },
                },
            };
            logger.debug({
                to: mailOptions.to,
                subject: mailOptions.subject,
                template: mailOptions.template,
            });

            // trigger the sending of the E-mail
            const sendMailResult = await transporter.sendMail(mailOptions);
            if (sendMailResult.rejected.length == 0) {
                logger.debug(sendMailResult);
            } else {
                logger.error(sendMailResult);
                emailErrors += 1;
            }
        }

        if (emailErrors == 0) {
            return true;
        } else {
            return false;
        }
    } catch (error) {
        logger.error(error);
        return false;
    }
};

module.exports = {
    autoResetPwd,
    resetPassword,
    notifJournaliere,
    contactDev,
    mailDeGroupe,
    commandeNotif,
};
