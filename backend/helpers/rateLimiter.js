// Limitation de débit par adresse IP (repris de Neptune et suiviMSC).
// Seuils, fenêtres et liste blanche (IP ou sous-réseaux CIDR) sont paramétrés dans le .env ; un seuil à 0 désactive
// la limite. Les compteurs sont en mémoire : ils repartent de zéro au redémarrage du backend.

const net = require('net');
const { rateLimit } = require('express-rate-limit');
const contexteRequete = require('./contexteRequete');
const logger = require('../winstonLogger');

const MESSAGE = 'Trop de tentatives, veuillez réessayer plus tard';

const lireEntier = (nom, defaut) => {
    const brut = process.env[nom];
    if (brut === undefined || brut === '') {
        return defaut;
    }
    const valeur = parseInt(brut);
    if (!Number.isInteger(valeur) || valeur < 0) {
        logger.error(
            'Valeur invalide pour ' +
                nom +
                ' : ' +
                brut +
                ' (valeur par défaut ' +
                defaut +
                ' utilisée)',
        );
        return defaut;
    }
    return valeur;
};

// Liste blanche : RATE_LIMIT_WHITELIST="192.168.0.0/16, 10.0.0.0/8, 127.0.0.1, ::1"
const construireListeBlanche = (definition) => {
    const liste = new net.BlockList();
    for (const entree of String(definition || '')
        .split(',')
        .map((e) => e.trim())
        .filter((e) => e.length > 0)) {
        try {
            const [adresse, prefixe] = entree.split('/');
            const type = net.isIPv6(adresse) ? 'ipv6' : net.isIPv4(adresse) ? 'ipv4' : null;
            if (type === null) {
                throw new Error('adresse invalide');
            }
            if (prefixe === undefined) {
                liste.addAddress(adresse, type);
            } else {
                const longueur = Number(prefixe);
                if (!/^\d+$/.test(prefixe) || longueur > (type === 'ipv4' ? 32 : 128)) {
                    throw new Error('préfixe invalide');
                }
                liste.addSubnet(adresse, longueur, type);
            }
        } catch (error) {
            logger.error(
                'RATE_LIMIT_WHITELIST : entrée ignorée "' + entree + '" (' + error.message + ')',
            );
        }
    }
    return liste;
};

let listeBlanche = null;
const estDansListeBlanche = (ip) => {
    if (listeBlanche === null) {
        listeBlanche = construireListeBlanche(process.env.RATE_LIMIT_WHITELIST);
    }
    const ipNormalisee = contexteRequete.normaliserIp(ip);
    if (ipNormalisee === null) {
        return false;
    }
    return listeBlanche.check(ipNormalisee, net.isIPv6(ipNormalisee) ? 'ipv6' : 'ipv4');
};

// IP réelle du client derrière le(s) reverse proxy(s) (TRUST_PROXY, défaut 1)
const configurerProxy = (app) => {
    lireEntier('TRUST_PROXY', 1); // journalise une éventuelle valeur invalide
    app.set('trust proxy', contexteRequete.nbProxysDeConfiance());
};

// Limiteur d'un groupe de routes. Les routes d'un même groupe partagent le même compteur par IP.
// reussite(req, res, corps) : si fournie, seules les requêtes en échec sont comptées (le résultat est lu dans le corps
// de la réponse JSON : les contrôleurs de connexion répondent 200 avec {auth: false} en cas d'échec).
const creerLimiteur = ({
    nom,
    variableMax,
    maxDefaut,
    variableFenetre,
    fenetreDefaut,
    reussite,
    reponse,
}) => {
    const max = lireEntier(variableMax, maxDefaut);
    const fenetreMin = lireEntier(variableFenetre, fenetreDefaut);

    const limiteur = rateLimit({
        windowMs: Math.max(fenetreMin, 1) * 60 * 1000,
        limit: max,
        standardHeaders: 'draft-8',
        legacyHeaders: false,
        skipSuccessfulRequests: reussite !== undefined,
        requestWasSuccessful: (req, res) => res.locals.limiteurReussite === true,
        skip: (req) => max === 0 || estDansListeBlanche(req.ip),
        handler: (req, res) => {
            logger.warn('Limitation de débit (' + nom + ') atteinte sur ' + req.originalUrl);
            res.status(429).json(reponse);
        },
    });

    if (reussite === undefined) {
        return [limiteur];
    }

    const memoriserResultat = (req, res, next) => {
        const jsonOrigine = res.json.bind(res);
        res.json = (corps) => {
            res.locals.limiteurReussite = res.statusCode < 400 && corps != null && reussite(corps);
            return jsonOrigine(corps);
        };
        next();
    };
    return [memoriserResultat, limiteur];
};

// Connexion : seules les tentatives ÉCHOUÉES sont comptées. Une demande de code MFA ou de changement du mot de passe
// provisoire suit un mot de passe correct : ce n'est pas un échec.
const limiteurConnexion = creerLimiteur({
    nom: 'connexion',
    variableMax: 'RATE_LIMIT_LOGIN_MAX',
    maxDefaut: 10,
    variableFenetre: 'RATE_LIMIT_LOGIN_FENETRE_MIN',
    fenetreDefaut: 15,
    reussite: (corps) =>
        corps.auth === true ||
        corps.changementMotDePasse === true ||
        (corps.mfaRequis === true && corps.message === 'Code MFA demandé'),
    reponse: { auth: false, message: MESSAGE },
});

// Code à usage unique de l'espace public des tenues : seuls les codes refusés sont comptés
const limiteurCodePublic = creerLimiteur({
    nom: 'code tenues',
    variableMax: 'RATE_LIMIT_LOGIN_MAX',
    maxDefaut: 10,
    variableFenetre: 'RATE_LIMIT_LOGIN_FENETRE_MIN',
    fenetreDefaut: 15,
    reussite: (corps) => corps.auth === true,
    reponse: { auth: false, message: MESSAGE },
});

// Demandes qui envoient un mail ou consomment un lien : mot de passe oublié (demande et lien), code des tenues
const limiteurCompte = creerLimiteur({
    nom: 'compte',
    variableMax: 'RATE_LIMIT_COMPTE_MAX',
    maxDefaut: 10,
    variableFenetre: 'RATE_LIMIT_COMPTE_FENETRE_MIN',
    fenetreDefaut: 60,
    reponse: { message: MESSAGE },
});

// Saisies publiques de l'espace bénévoles (alertes, rapports de consommation)
const limiteurPublic = creerLimiteur({
    nom: 'public',
    variableMax: 'RATE_LIMIT_PUBLIC_MAX',
    maxDefaut: 30,
    variableFenetre: 'RATE_LIMIT_PUBLIC_FENETRE_MIN',
    fenetreDefaut: 60,
    reponse: { message: MESSAGE },
});

module.exports = {
    configurerProxy,
    estDansListeBlanche,
    limiterConnexion: () => limiteurConnexion,
    limiterCodePublic: () => limiteurCodePublic,
    limiterCompte: () => limiteurCompte,
    limiterPublic: () => limiteurPublic,
};
