const { format, createLogger, transports } = require('winston');
const { combine, timestamp, align, printf, json, errors } = format;

const DailyRotateFile = require('winston-daily-rotate-file');
const contexteRequete = require('./helpers/contexteRequete');

const CHAMPS_IDENTITE = [
    'idPersonne',
    'identifiant',
    'tokenDelegationActive',
    'tokenDelegationInitialIdPersonne',
    'tokenDelegationInitialIdentifiant',
];

// Ajoute l'adresse IP et l'identité à l'origine de l'action (requête HTTP en cours, contexteRequete.js).
// Les valeurs passées explicitement à l'appel du logger ({idPersonne, identifiant...}) restent prioritaires.
const ajouterContexte = format((info) => {
    info.ip = contexteRequete.ipCourante();

    const identite = contexteRequete.identiteCourante();
    // Contexte appliqué sans valeur explicite, ou pour la même personne (complète l'identifiant et la délégation)
    if (identite && (!(info.idPersonne > 0) || info.idPersonne == identite.idPersonne)) {
        for (const champ of CHAMPS_IDENTITE) {
            if (info[champ] === undefined || info[champ] === null) {
                info[champ] = identite[champ];
            }
        }
    }
    return info;
});

// Une valeur issue des données (identifiant) ne doit pas pouvoir créer de fausses lignes ni de fausses colonnes
const pourColonne = (valeur) => String(valeur).replace(/[\p{Cc}[\]]/gu, '?');

// Lignes suivantes d'un message (pile d'appels, valeur saisie contenant un retour à la ligne) indentées : aucune ne peut
// se faire passer pour une nouvelle ligne du journal
const pourMessage = (message) => String(message).replace(/\r?\n|\r/g, '\n    ');

const delegationActive = (info) =>
    info.tokenDelegationActive === true || info.tokenDelegationActive == 1;

const logFormat = combine(
    ajouterContexte(),
    timestamp(),
    json(),
    align(),
    errors({ stack: true }),
    printf(
        (info) =>
            `[${info.timestamp}][${info.level}][${info.idPersonne > 0 ? 'idPersonne: ' + pourColonne(info.idPersonne) : 'SYSTEM'}][${info.identifiant ? 'identifiant: ' + pourColonne(info.identifiant) : 'SYSTEM'}][delegation: ${delegationActive(info)}][userInitial: ${delegationActive(info) ? pourColonne(info.tokenDelegationInitialIdPersonne) + ' ' + pourColonne(info.tokenDelegationInitialIdentifiant) : 'N/A'}][${info.ip ? 'ip: ' + info.ip : 'SYSTEM'}] ${pourMessage(info.message)}${info.backupBeforeDrop ? ' ' + JSON.stringify(info.backupBeforeDrop) : ''}`,
    ),
);

const transport = new DailyRotateFile({
    filename: 'logs/%DATE%.log',
    datePattern: 'YYYY-MM-DD',
    zippedArchive: false,
    maxSize: '20m',
    maxFiles: '365d',
    prepend: true,
    level: process.env.LOG_LEVEL,
});

const logger = createLogger({
    format: logFormat,
    transports: [
        transport,
        new transports.Console({
            level: process.env.LOG_LEVEL,
        }),
    ],
});

module.exports = logger;
