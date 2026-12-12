// Validation des entrées (routes et événements socket) avec zod (repris de suiviMSC et Neptune).
// - Les champs non prévus par le schéma sont retirés : le contrôleur ne reçoit que des champs vérifiés.
// - Les valeurs sont vérifiées sans être converties : les formes réellement envoyées par le front sont acceptées
//   (identifiant 12 ou "12", booléen true/false/0/1, date ISO ou « AAAA-MM-JJ HH:mm:ss »), et transmises telles quelles.
// - Les identifiants qui désignent l'objet traité sont obligatoires ; les autres champs sont facultatifs (vides acceptés).
// - Refus : 400 (route) ou réponse { ok: false } (socket), et un avertissement au journal, qui nomme les champs et les
//   règles en cause sans jamais leurs valeurs.
// Les schémas sont dans schemas/, à l'image des contrôleurs ; ceux des événements socket dans schemas/sockets.js.
const z = require('zod');
const logger = require('../winstonLogger');

// ---- Types (sans conversion) ----------------------------------------------------------------------------------------

// Identifiant : entier positif, en nombre ou en texte
const id = () => z.union([z.number().int().nonnegative(), z.string().regex(/^\d+$/)]);
// Entier ; un booléen est accepté (colonnes entières utilisées comme indicateurs : 1 ou 0 en base)
const entier = () => z.union([z.number().int(), z.string().regex(/^-?\d+$/), z.boolean()]);
// Nombre décimal : point seulement (MariaDB refuse la virgule : « 12,5 » finirait en erreur de la base)
const nombre = () => z.union([z.number(), z.string().regex(/^-?(\d+(\.\d*)?|\.\d+)$/)]);
const booleen = () =>
    z.union([z.boolean(), z.literal(0), z.literal(1), z.enum(['0', '1', 'true', 'false'])]);
// Texte limité à la taille de sa colonne (sans limite : colonnes text, jetons) ; un nombre est accepté (valeurs
// numériques saisies dans un champ texte)
const texte = (max) => z.union([max ? z.string().max(max) : z.string(), z.number()]);
// Texte seulement (pas de nombre) : champ traité par une méthode de texte (trim, substring…) par le contrôleur
const chaine = (max) => (max ? z.string().max(max) : z.string());
// Date, mois ou date et heure, tels qu'envoyés par le front et acceptés par MariaDB : ISO 8601 (Date sérialisée en
// JSON), « AAAA-MM-JJ[ HH:mm[:ss]] », « AAAA/MM/JJ[ HH:mm] », « AAAA-MM »
const FORMAT_DATE =
    /^\d{4}[-/]\d{2}([-/]\d{2}([T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?)?)?$/;
const date = () =>
    z
        .string()
        .regex(FORMAT_DATE)
        .refine(
            (v) => !Number.isNaN(Date.parse(v.replace(/\//g, '-').replace(' ', 'T'))),
            'date invalide',
        );
// Liste d'éléments du type donné
const liste = (element) => z.array(element);
// Objet transmis à un traitement (option d'une liste déroulante…) : les champs connus sont vérifiés, les autres
// conservés pour ce traitement
const objet = (champs) => z.looseObject(champs);
// Champ facultatif : absent, null ou vide
const facultatif = (schema) => z.union([schema, z.literal(''), z.null()]).optional();

// ---- Application ----------------------------------------------------------------------------------------------------

// Problèmes relevés, sans les valeurs : « chemin : code »
const problemes = (erreur) =>
    erreur.issues
        .map((i) => (i.path.length ? i.path.join('.') : '(racine)') + ' : ' + i.code)
        .join(' ; ');

// Adresse journalisée sans ses paramètres (?cle=valeur) : les valeurs reçues n'apparaissent jamais au journal
const refuser = (req, res, erreur) => {
    logger.warn(
        'Entrées refusées ' +
            req.method +
            ' ' +
            req.originalUrl.split('?')[0] +
            ' : ' +
            problemes(erreur),
    );
    return res.sendStatus(400);
};

// Corps de la requête (JSON, ou champs d'un formulaire multipart après multer) : remplacé par sa version vérifiée
const validerCorps = (schema) => (req, res, next) => {
    const resultat = schema.safeParse(req.body ?? {});
    if (!resultat.success) {
        return refuser(req, res, resultat.error);
    }
    req.body = resultat.data;
    next();
};

// Paramètres de l'adresse (?cle=valeur) : vérifiés seulement (req.query n'est pas remplaçable sous Express 5)
const validerQuery = (schema) => (req, res, next) => {
    const resultat = schema.safeParse(req.query ?? {});
    if (!resultat.success) {
        return refuser(req, res, resultat.error);
    }
    next();
};

// Événement socket : le gestionnaire reçoit les données vérifiées ; sinon il n'est pas exécuté et l'accusé de
// réception éventuel (dernier argument) reçoit { ok: false }
const validerSocket =
    (evenement, schema, gestionnaire) =>
    (data, ...suite) => {
        const resultat = schema.safeParse(data ?? {});
        if (!resultat.success) {
            logger.warn('Entrées refusées socket ' + evenement + ' : ' + problemes(resultat.error));
            const ack = suite[suite.length - 1];
            if (typeof ack === 'function') {
                ack({ ok: false, message: 'Données invalides' });
            }
            return;
        }
        return gestionnaire(resultat.data, ...suite);
    };

module.exports = {
    z,
    id,
    entier,
    nombre,
    booleen,
    texte,
    chaine,
    date,
    liste,
    objet,
    facultatif,
    validerCorps,
    validerQuery,
    validerSocket,
};
