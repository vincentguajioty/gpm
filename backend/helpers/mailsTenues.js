// Mails des tenues : affectations, retours, accès public, demandes de remplacement et de prêt
const db = require('../db');
const logger = require('../winstonLogger');
const { getTransporter, handlebarOptions, hbs } = require('./mailTransport');

const tenuesAffectation = async (requestInfo) => {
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
            subject: '[' + process.env.APP_NAME + "] Affectation d'une tenue",
            template: 'tenuesAffectation', // the name of the template file i.e email.handlebars
            context: {
                appname: process.env.APP_NAME,
                urlsite: configDB.urlsite,
                tableauTenues: requestInfo.otherContent,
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

const tenuesRetourAnticipation = async (requestInfo) => {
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
            subject: '[' + process.env.APP_NAME + '] Pensez au retour de votre tenue',
            template: 'tenuesRetourAnticipation', // the name of the template file i.e email.handlebars
            context: {
                appname: process.env.APP_NAME,
                urlsite: configDB.urlsite,
                tableauTenues: requestInfo.otherContent,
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

const tenuesRetourRetard = async (requestInfo) => {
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
            subject: '[' + process.env.APP_NAME + "] RAPPEL - Retour d'une tenue",
            template: 'tenuesRetourRetard', // the name of the template file i.e email.handlebars
            context: {
                appname: process.env.APP_NAME,
                urlsite: configDB.urlsite,
                tableauTenues: requestInfo.otherContent,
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

const authentTenuesPublic = async (requestInfo) => {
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
            subject: '[' + process.env.APP_NAME + '] Code de consultation de vos éléments de tenue',
            template: 'authentTenuesPublic', // the name of the template file i.e email.handlebars
            context: {
                appname: process.env.APP_NAME,
                urlsite: configDB.urlsite,
                codeUsageUnique: requestInfo.otherContent,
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

const confirmationDemandeRemplacementTenue = async (requestInfo) => {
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
            subject: '[' + process.env.APP_NAME + "] Demande de remplacement d'un élément de tenue",
            template: 'confirmationDemandeRemplacementTenue', // the name of the template file i.e email.handlebars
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

const benevoleDemandeRemplacementTenue = async (requestInfo) => {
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

        let detailsTenue = await db.query(
            `
            SELECT
                *
            FROM
                VIEW_TENUES_AFFECTATION
            WHERE
                idTenue = :idTenue
        `,
            {
                idTenue: requestInfo.idObject,
            },
        );
        detailsTenue = detailsTenue[0];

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
                    '] Demande de remplacement de tenue pour ' +
                    detailsTenue.nomPrenomExterne,
                template: 'benevoleDemandeRemplacementTenue', // the name of the template file i.e email.handlebars
                context: {
                    personne: personne,
                    detailsTenue: detailsTenue,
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

const acceptationDemandeRemplacementTenue = async (requestInfo) => {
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
                '[' +
                process.env.APP_NAME +
                '] Acceptation de votre demande de remplacement de tenue',
            template: 'acceptationDemandeRemplacementTenue', // the name of the template file i.e email.handlebars
            context: {
                appname: process.env.APP_NAME,
                urlsite: configDB.urlsite,
                reponseDetails: requestInfo.otherContent,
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

const rejetDemandeRemplacementTenue = async (requestInfo) => {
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
                '[' + process.env.APP_NAME + '] Refus de votre demande de remplacement de tenue',
            template: 'rejetDemandeRemplacementTenue', // the name of the template file i.e email.handlebars
            context: {
                appname: process.env.APP_NAME,
                urlsite: configDB.urlsite,
                reponseDetails: requestInfo.otherContent,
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

const etatDesPretsPublicsTenue = async (requestInfo) => {
    try {
        // use a template file with nodemailer
        let configDB = await db.query(`SELECT * FROM CONFIG;`);
        configDB = configDB[0];

        const transporter = getTransporter();
        transporter.use('compile', hbs(handlebarOptions));

        //get data for the email
        const tenues = await db.query(
            `
            SELECT
                *
            FROM
                VIEW_TENUES_AFFECTATION
            WHERE
                idExterne = :idExterne
                AND
                demandeBenevolePret = true
        `,
            {
                idExterne: requestInfo.idObject,
            },
        );

        //get users and send the mail to each one
        let mailOptions = {};
        let emailErrors = 0;
        mailOptions = {
            from: process.env.APP_NAME + ' <' + process.env.SMTP_USER + '>', // sender address
            to: requestInfo.otherMail, // list of receivers
            cc: configDB.mailcopy ? configDB.mailserver : null,
            subject: '[' + process.env.APP_NAME + '] Votre demande de prêt de tenue',
            template: 'etatDesPretsPublicsTenue', // the name of the template file i.e email.handlebars
            context: {
                appname: process.env.APP_NAME,
                urlsite: configDB.urlsite,
                tenues: tenues,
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

const benevoleDemandePretTenue = async (requestInfo) => {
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

        let detailsDemande = await db.query(
            `
            SELECT
                *
            FROM
                VIEW_TENUES_AFFECTATION
            WHERE
                idTenue = :idTenue
        `,
            {
                idTenue: requestInfo.idObject,
            },
        );
        detailsDemande = detailsDemande[0];

        const tenues = await db.query(
            `
            SELECT
                *
            FROM
                VIEW_TENUES_AFFECTATION
            WHERE
                idExterne = :idExterne
                AND
                demandeBenevolePret = true
        `,
            {
                idExterne: detailsDemande.idExterne,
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
                    '] Demande de prêt de tenue pour ' +
                    detailsDemande.nomPrenomExterne,
                template: 'benevoleDemandePretTenue', // the name of the template file i.e email.handlebars
                context: {
                    personne: personne,
                    detailsDemande: detailsDemande,
                    tenues: tenues,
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

const acceptationDemandePretTenue = async (requestInfo) => {
    try {
        // use a template file with nodemailer
        let configDB = await db.query(`SELECT * FROM CONFIG;`);
        configDB = configDB[0];

        const transporter = getTransporter();
        transporter.use('compile', hbs(handlebarOptions));

        //get data for the email
        const tenue = await db.query(
            `
            SELECT
                *
            FROM
                VIEW_TENUES_AFFECTATION
            WHERE
                idTenue = :idTenue
        `,
            {
                idTenue: requestInfo.idObject,
            },
        );

        //get users and send the mail to each one
        let mailOptions = {};
        let emailErrors = 0;
        mailOptions = {
            from: process.env.APP_NAME + ' <' + process.env.SMTP_USER + '>', // sender address
            to: requestInfo.otherMail, // list of receivers
            cc: configDB.mailcopy ? configDB.mailserver : null,
            subject: '[' + process.env.APP_NAME + '] Acceptation de votre demande de prêt de tenue',
            template: 'acceptationDemandePretTenue', // the name of the template file i.e email.handlebars
            context: {
                appname: process.env.APP_NAME,
                urlsite: configDB.urlsite,
                reponseDetails: requestInfo.otherContent,
                tenue: tenue[0],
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

const rejetDemandePretTenue = async (requestInfo) => {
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
                '[' +
                process.env.APP_NAME +
                '] Refus de toute ou partie de votre demande de prêt de tenue',
            template: 'rejetDemandePretTenue', // the name of the template file i.e email.handlebars
            context: {
                appname: process.env.APP_NAME,
                urlsite: configDB.urlsite,
                reponseDetails: requestInfo.otherContent,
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

module.exports = {
    tenuesAffectation,
    tenuesRetourAnticipation,
    tenuesRetourRetard,
    authentTenuesPublic,
    confirmationDemandeRemplacementTenue,
    benevoleDemandeRemplacementTenue,
    acceptationDemandeRemplacementTenue,
    rejetDemandeRemplacementTenue,
    etatDesPretsPublicsTenue,
    benevoleDemandePretTenue,
    acceptationDemandePretTenue,
    rejetDemandePretTenue,
};
