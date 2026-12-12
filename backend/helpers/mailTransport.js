// Envoi des mails : transport SMTP et gabarits Handlebars, communs à tous les mails
const fs = require('fs');
const nodemailer = require('nodemailer');
const path = require('path');
const hbsHelpers = require('./handlebarsHelpers');

// Module ESM depuis la version 7 : la fonction est l'export par défaut
const hbs = require('nodemailer-express-handlebars').default;

const handlebarOptions = {
    viewEngine: {
        partialsDir: path.resolve('./templates/'),
        defaultLayout: false,
        helpers: hbsHelpers,
    },
    viewPath: path.resolve('./templates/'),
};

const getTransporter = () => {
    let transporterOptions = {
        host: process.env.SMTP_SERVER,
        port: process.env.SMTP_PORT,
        secure: process.env.SMTP_SECURE == 1 ? true : false,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASSWORD,
        },
    };

    if(process.env.DKIM_ENABLED && process.env.DKIM_ENABLED == true)
    {
        transporterOptions.dkim = {
            domainName: process.env.DKIM_DOMAIN,
            keySelector: process.env.DKIM_KEYSELECTOR,
            privateKey: fs.readFileSync('./privateDKIM.pem', "utf8"),
        }
    }

    return nodemailer.createTransport(transporterOptions);
}

module.exports = {
    hbs,
    handlebarOptions,
    getTransporter,
};
