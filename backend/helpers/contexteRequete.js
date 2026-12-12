// Contexte d'exécution d'une requête HTTP (AsyncLocalStorage, natif Node), repris de Neptune.
// Permet au logger d'indiquer l'adresse IP et l'utilisateur à l'origine de toute action, sans transmettre la requête.
// Ce module ne doit pas dépendre du logger (il est lui-même utilisé par le logger).

const { AsyncLocalStorage } = require('async_hooks');
const net = require('net');

const stockage = new AsyncLocalStorage();

// Valeur journalisée lorsqu'une requête n'a pas d'adresse IP exploitable
const IP_INDETERMINEE = 'indéterminée';

// Nombre de reverse proxys de confiance devant le backend (TRUST_PROXY, défaut 1 ; 0 = connexion directe).
// Lu à l'usage et non au chargement.
const nbProxysDeConfiance = () => {
    const valeur = parseInt(process.env.TRUST_PROXY);
    return Number.isInteger(valeur) && valeur >= 0 ? valeur : 1;
};

// Adresse IP valide uniquement (une IPv4 vue au travers d'une socket IPv6 est ramenée à sa forme IPv4), sinon null
const normaliserIp = (ip) => {
    if (typeof ip !== 'string') {
        return null;
    }
    const candidate =
        ip.startsWith('::ffff:') && net.isIPv4(ip.substring(7)) ? ip.substring(7) : ip;
    return net.isIP(candidate) ? candidate : null;
};

// Middleware Express : tout ce qui s'exécute pour cette requête connaît l'IP du client (req.ip applique 'trust proxy')
const middlewareExpress = (req, res, next) => {
    stockage.run({ ip: normaliserIp(req.ip) || IP_INDETERMINEE }, next);
};

// Identité authentifiée de la requête en cours, renseignée dès que le jeton est vérifié :
// { idPersonne, identifiant, tokenDelegationActive, tokenDelegationInitialIdPersonne, tokenDelegationInitialIdentifiant }
const definirIdentite = (identite) => {
    const contexte = stockage.getStore();
    if (contexte && identite) {
        contexte.identite = identite;
    }
};

const identiteCourante = () => {
    const contexte = stockage.getStore();
    return contexte && contexte.identite ? contexte.identite : null;
};

// IP associée à l'exécution en cours, ou null (cron, démarrage...)
const ipCourante = () => {
    const contexte = stockage.getStore();
    return contexte ? contexte.ip : null;
};

module.exports = {
    nbProxysDeConfiance,
    normaliserIp,
    middlewareExpress,
    definirIdentite,
    identiteCourante,
    ipCourante,
};
