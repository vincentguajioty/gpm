const mariadb = require('mariadb');

// Paramètres de connexion communs au pool de l'application et aux migrations (processMAJ.js)
const parametresConnexion = () => ({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    checkDuplicate: false,
    supportBigNumbers: true,
    namedPlaceholders: true,
    dateStrings: [
        'DATE',
        'DATETIME'
    ],
});

// Pool de l'application : une requête = une seule instruction SQL (multipleStatements désactivé). Une injection SQL
// éventuelle ne peut plus enchaîner d'autres instructions. Les scripts de migration passent par une connexion dédiée.
const db = mariadb.createPool({
    ...parametresConnexion(),
    multipleStatements: false,
});

db.parametresConnexion = parametresConnexion;

module.exports = db;
