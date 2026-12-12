// Mails des alertes des bénévoles (lots, véhicules, VHF) et de fin de déclaration de consommation
const db = require('../db');
const logger = require('../winstonLogger');
const { getTransporter, handlebarOptions, hbs } = require('./mailTransport');

const confirmationAlerteLot = async (requestInfo) => {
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
            subject: '[' + process.env.APP_NAME + '] Alerte sur un lot opérationnel',
            template: 'confirmationAlerteLot', // the name of the template file i.e email.handlebars
            context: {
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

const alerteBenevolesLot = async (requestInfo) => {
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

        let detailsAlerte = await db.query(
            `
            SELECT
                a.*,
                e.libelleLotsAlertesEtat,
                e.couleurLotsAlertesEtat,
                v.libelleLot,
                p.nomPersonne,
                p.prenomPersonne
            FROM
                LOTS_ALERTES a
                LEFT OUTER JOIN LOTS_ALERTES_ETATS e ON a.idLotsAlertesEtat = e.idLotsAlertesEtat
                LEFT OUTER JOIN LOTS_LOTS v ON a.idLot = v.idLot
                LEFT OUTER JOIN PERSONNE_REFERENTE p ON a.idTraitant = p.idPersonne
            WHERE
                a.idAlerte = :idAlerte
        `,
            {
                idAlerte: requestInfo.idObject,
            },
        );
        detailsAlerte = detailsAlerte[0];

        //get users and send the mail to each one
        let mailOptions = {};
        let emailErrors = 0;
        for (const personne of users) {
            mailOptions = {
                from: process.env.APP_NAME + ' <' + process.env.SMTP_USER + '>', // sender address
                to: personne.mailPersonne, // list of receivers
                cc: configDB.mailcopy ? configDB.mailserver : null,
                subject: '[' + process.env.APP_NAME + '] Alerte sur ' + detailsAlerte.libelleLot,
                template: 'alerteBenevolesLot', // the name of the template file i.e email.handlebars
                context: {
                    personne: personne,
                    detailsAlerte: detailsAlerte,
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

const confirmationAlerteVehicule = async (requestInfo) => {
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
            subject: '[' + process.env.APP_NAME + '] Alerte sur un véhicule',
            template: 'confirmationAlerteVehicule', // the name of the template file i.e email.handlebars
            context: {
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

const alerteBenevolesVehicule = async (requestInfo) => {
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

        let detailsAlerte = await db.query(
            `
            SELECT
                a.*,
                e.libelleVehiculesAlertesEtat,
                e.couleurVehiuclesAlertesEtat,
                v.libelleVehicule,
                p.nomPersonne,
                p.prenomPersonne
            FROM
                VEHICULES_ALERTES a
                LEFT OUTER JOIN VEHICULES_ALERTES_ETATS e ON a.idVehiculesAlertesEtat = e.idVehiculesAlertesEtat
                LEFT OUTER JOIN VEHICULES v ON a.idVehicule = v.idVehicule
                LEFT OUTER JOIN PERSONNE_REFERENTE p ON a.idTraitant = p.idPersonne
            WHERE
                a.idAlerte = :idAlerte
        `,
            {
                idAlerte: requestInfo.idObject,
            },
        );
        detailsAlerte = detailsAlerte[0];

        //get users and send the mail to each one
        let mailOptions = {};
        let emailErrors = 0;
        for (const personne of users) {
            mailOptions = {
                from: process.env.APP_NAME + ' <' + process.env.SMTP_USER + '>', // sender address
                to: personne.mailPersonne, // list of receivers
                cc: configDB.mailcopy ? configDB.mailserver : null,
                subject:
                    '[' + process.env.APP_NAME + '] Alerte sur ' + detailsAlerte.libelleVehicule,
                template: 'alerteBenevolesVehicule', // the name of the template file i.e email.handlebars
                context: {
                    personne: personne,
                    detailsAlerte: detailsAlerte,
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

const confirmationAlerteVHF = async (requestInfo) => {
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
            subject: '[' + process.env.APP_NAME + '] Alerte sur un équipement de transmission',
            template: 'confirmationAlerteVHF', // the name of the template file i.e email.handlebars
            context: {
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

const alerteBenevolesVHF = async (requestInfo) => {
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

        let detailsAlerte = await db.query(
            `
            SELECT
                a.*,
                e.libelleVHFAlertesEtat,
                e.couleurVHFAlertesEtat,
                v.vhfIndicatif,
                p.nomPersonne,
                p.prenomPersonne
            FROM
                VHF_ALERTES a
                LEFT OUTER JOIN VHF_ALERTES_ETATS e ON a.idVHFAlertesEtat = e.idVHFAlertesEtat
                LEFT OUTER JOIN VHF_EQUIPEMENTS v ON a.idVhfEquipement = v.idVhfEquipement
                LEFT OUTER JOIN PERSONNE_REFERENTE p ON a.idTraitant = p.idPersonne
            WHERE
                a.idAlerte = :idAlerte
        `,
            {
                idAlerte: requestInfo.idObject,
            },
        );
        detailsAlerte = detailsAlerte[0];

        //get users and send the mail to each one
        let mailOptions = {};
        let emailErrors = 0;
        for (const personne of users) {
            mailOptions = {
                from: process.env.APP_NAME + ' <' + process.env.SMTP_USER + '>', // sender address
                to: personne.mailPersonne, // list of receivers
                cc: configDB.mailcopy ? configDB.mailserver : null,
                subject: '[' + process.env.APP_NAME + '] Alerte sur ' + detailsAlerte.vhfIndicatif,
                template: 'alerteBenevolesVHF', // the name of the template file i.e email.handlebars
                context: {
                    personne: personne,
                    detailsAlerte: detailsAlerte,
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

const finDeclarationConso = async (requestInfo) => {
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

        //infos générales sur la déclaration
        const consommation = await db.query(
            `
            SELECT
                *
            FROM
                LOTS_CONSOMMATION
            WHERE
                idConsommation = :idConsommation
        `,
            {
                idConsommation: requestInfo.idObject,
            },
        );
        const qttMaterielsReconditionne = await db.query(
            `
            SELECT
                COUNT(idConsommationMateriel) as nb
            FROM
                LOTS_CONSOMMATION_MATERIEL
            WHERE
                idConsommation = :idConsommation
                AND
                idConteneur IS NOT NULL
        `,
            {
                idConsommation: requestInfo.idObject,
            },
        );
        consommation[0].qttMaterielsReconditionne = qttMaterielsReconditionne[0].nb;
        const qttMaterielsNonReconditionne = await db.query(
            `
            SELECT
                COUNT(idConsommationMateriel) as nb
            FROM
                LOTS_CONSOMMATION_MATERIEL
            WHERE
                idConsommation = :idConsommation
                AND
                idConteneur IS NULL
        `,
            {
                idConsommation: requestInfo.idObject,
            },
        );
        consommation[0].qttMaterielsNonReconditionne = qttMaterielsNonReconditionne[0].nb;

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
                    '] Consommation lors de ' +
                    consommation[0].evenementConsommation,
                template: 'finDeclarationConso', // the name of the template file i.e email.handlebars
                context: {
                    personne: personne,
                    consommation: consommation[0],
                    appname: process.env.APP_NAME,
                    urlsite: configDB.urlsite,
                    consommation_benevoles_auto:
                        configDB.consommation_benevoles_auto == true ? 1 : 0,
                    cc: configDB.mailcopy ? configDB.mailserver : null,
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
    confirmationAlerteLot,
    alerteBenevolesLot,
    confirmationAlerteVehicule,
    alerteBenevolesVehicule,
    confirmationAlerteVHF,
    alerteBenevolesVHF,
    finDeclarationConso,
};
