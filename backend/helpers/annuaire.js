// Annuaire LDAP : authentification et groupes d'un utilisateur.
// Composant COMMUN aux projets (fichier identique d'un projet à l'autre) : il ne dépend que de ldapts et des variables
// d'environnement ; le journal du projet lui est fourni par configurerJournal(). Ce qu'on fait des groupes (profils,
// droits) reste dans chaque projet.
//
// Deux types d'annuaire (LDAP_ISWINAD) :
// - 0 : OpenLDAP, dont le paquet « LDAP Server » de Synology — compte uid=<identifiant>,cn=users,<LDAP_BASEDN>,
//   lu directement par son DN ;
// - 1 : Active Directory, dont le paquet « Directory Server » de Synology (Samba) — connexion par l'UPN
//   <identifiant>@<LDAP_DOMAIN>, compte cherché sous LDAP_BASEDN par son userPrincipalName.
// Les groupes sont lus dans l'attribut memberOf du compte (demandé explicitement : attribut « opérationnel » sous
// OpenLDAP, rendu seulement sur demande).
//
// Variables : LDAP_URL (ldap://hôte:389 ou ldaps://hôte:636), LDAP_ISWINAD, LDAP_DOMAIN (domaine AD), LDAP_BASEDN,
// LDAP_USER et LDAP_PASSWORD (compte de service, qui lit les groupes), LDAP_SSL (1 : passage en TLS par STARTTLS sur
// ldap://), LDAP_TLS_CA_FILE (certificat de l'autorité qui a signé celui de l'annuaire, au format PEM, si elle n'est pas
// reconnue par le système), LDAP_TLS_VERIFY (0 : certificat non vérifié — déconseillé).
// Ancien format (Neptune jusqu'à la 9.13) : adresse du serveur dans LDAP_DOMAIN, sans LDAP_URL — accepté, avec un
// avertissement.
const fs = require('fs');
const net = require('net');
const tls = require('tls');
const { Client, InvalidCredentialsError, NoSuchObjectError } = require('ldapts');

// Délai maximal d'une opération (connexion, bind, recherche) : un annuaire injoignable ne bloque pas la connexion
const DELAI_MS = 10000;

let journal = { debug: () => {}, info: () => {}, warn: console.warn, error: console.error };
const configurerJournal = (logger) => {
    journal = logger;
};
const avertissementsDonnes = new Set();
const avertirUneFois = (message) => {
    if (!avertissementsDonnes.has(message)) {
        avertissementsDonnes.add(message);
        journal.warn(message);
    }
};

// ---- Valeurs reçues ------------------------------------------------------------------------------------------------

// Échappement d'une valeur insérée dans un DN (RFC 4514) : , + " \ < > ; = NUL, # ou espace en tête, espace en fin
const echapperValeurDN = (valeur) =>
    String(valeur)
        .replace(/[\\,+"<>;=]/g, (c) => '\\' + c)
        .replace(/\0/g, '\\00')
        .replace(/^([#\s])/, '\\$1')
        .replace(/(\s)$/, '\\$1');

// Échappement d'une valeur insérée dans un filtre de recherche (RFC 4515) : * ( ) \ NUL
const echapperValeurFiltre = (valeur) =>
    String(valeur).replace(
        /[*()\\\0]/g,
        (c) => '\\' + c.charCodeAt(0).toString(16).padStart(2, '0'),
    );

// Identifiant acceptable : texte non vide, sans caractère de contrôle, sans @ (le domaine est ajouté par la
// configuration : un utilisateur ne choisit pas le domaine contre lequel il s'authentifie)
const identifiantValide = (identifiant) =>
    typeof identifiant === 'string' &&
    identifiant.trim().length > 0 &&
    identifiant.length <= 256 &&
    !/\p{Cc}/u.test(identifiant) &&
    !identifiant.includes('@');

// ---- Configuration -------------------------------------------------------------------------------------------------

class ErreurConfiguration extends Error {}

const lireConfiguration = () => {
    const env = process.env;
    const modeAD = env.LDAP_ISWINAD == 1;
    let url = env.LDAP_URL;
    let domaine = env.LDAP_DOMAIN;
    if (!url && /^ldaps?:\/\//i.test(domaine || '')) {
        avertirUneFois(
            'Annuaire : adresse du serveur lue dans LDAP_DOMAIN (ancien format) ; la mettre dans LDAP_URL',
        );
        url = domaine;
        domaine = undefined;
    }
    if (!url || !/^ldaps?:\/\/[^/]+/i.test(url)) {
        throw new ErreurConfiguration(
            'Annuaire : LDAP_URL absente ou invalide (ldap://hôte:389 ou ldaps://hôte:636)',
        );
    }
    if (modeAD && (!domaine || /^ldaps?:/i.test(domaine))) {
        throw new ErreurConfiguration(
            'Annuaire : LDAP_DOMAIN (domaine Active Directory, ex. exemple.local) absent',
        );
    }
    if (!env.LDAP_BASEDN) {
        throw new ErreurConfiguration('Annuaire : LDAP_BASEDN absent');
    }
    const hote = new URL(url).hostname.replace(/^\[|\]$/g, '');
    const ldaps = /^ldaps:/i.test(url);
    const starttls = !ldaps && env.LDAP_SSL == 1;
    const verifier = env.LDAP_TLS_VERIFY !== '0';
    let ca;
    if (env.LDAP_TLS_CA_FILE) {
        try {
            ca = fs.readFileSync(env.LDAP_TLS_CA_FILE);
        } catch {
            throw new ErreurConfiguration(
                'Annuaire : LDAP_TLS_CA_FILE illisible (' + env.LDAP_TLS_CA_FILE + ')',
            );
        }
    }
    if (!ldaps && !starttls) {
        avertirUneFois(
            'Annuaire : connexion sans chiffrement (ni ldaps:// ni LDAP_SSL=1) : les mots de passe circulent en clair',
        );
    }
    if ((ldaps || starttls) && !verifier) {
        avertirUneFois(
            "Annuaire : LDAP_TLS_VERIFY=0, le certificat de l'annuaire n'est pas vérifié (connexion chiffrée mais " +
                'serveur non authentifié) : fournir plutôt LDAP_TLS_CA_FILE',
        );
    }
    // Nom vérifié dans le certificat : celui de LDAP_URL (sans lui, Node vérifierait « localhost » après STARTTLS)
    const optionsTls = {
        host: hote,
        ...(net.isIP(hote) ? {} : { servername: hote }),
        rejectUnauthorized: verifier,
        minVersion: 'TLSv1.2',
        ...(ca ? { ca } : {}),
    };
    return {
        url,
        hote,
        modeAD,
        domaine,
        baseDN: env.LDAP_BASEDN,
        ldaps,
        starttls,
        verifier,
        fichierCA: env.LDAP_TLS_CA_FILE || null,
        optionsTls,
        compteService: env.LDAP_USER,
        motDePasseService: env.LDAP_PASSWORD,
    };
};

// Nom de connexion : UPN (AD) ou DN (OpenLDAP)
const nomConnexion = (cfg, identifiant) =>
    cfg.modeAD
        ? identifiant + '@' + cfg.domaine
        : 'uid=' + echapperValeurDN(identifiant) + ',cn=users,' + cfg.baseDN;

// Compte de service : DN complet ou UPN utilisés tels quels, sinon construit comme un compte ordinaire
const nomCompteService = (cfg) => {
    const compte = cfg.compteService || '';
    if (compte.includes('=') || (cfg.modeAD && compte.includes('@'))) return compte;
    return nomConnexion(cfg, compte);
};

// ---- Connexion -----------------------------------------------------------------------------------------------------

// Cause lisible d'un échec réseau ou TLS (sans aucune donnée d'authentification)
const CAUSES_TLS = {
    SELF_SIGNED_CERT_IN_CHAIN:
        'certificat signé par une autorité inconnue : fournir son certificat dans LDAP_TLS_CA_FILE',
    DEPTH_ZERO_SELF_SIGNED_CERT: 'certificat auto-signé : le fournir dans LDAP_TLS_CA_FILE',
    UNABLE_TO_VERIFY_LEAF_SIGNATURE:
        'certificat signé par une autorité inconnue : fournir son certificat dans LDAP_TLS_CA_FILE',
    UNABLE_TO_GET_ISSUER_CERT_LOCALLY:
        'certificat signé par une autorité inconnue : fournir son certificat dans LDAP_TLS_CA_FILE',
    CERT_HAS_EXPIRED: "certificat de l'annuaire expiré",
    ERR_TLS_CERT_ALTNAME_INVALID:
        "le nom du serveur (LDAP_URL) ne figure pas dans le certificat de l'annuaire",
};
const causeErreur = (erreur) => {
    if (erreur instanceof ErreurConfiguration) return erreur.message;
    const code = erreur?.code;
    if (CAUSES_TLS[code]) return 'certificat refusé : ' + CAUSES_TLS[code] + ' (' + code + ')';
    if (code === 'ECONNREFUSED') return 'connexion refusée (adresse ou port de LDAP_URL)';
    if (code === 'ENOTFOUND' || code === 'EAI_AGAIN')
        return 'nom du serveur introuvable (LDAP_URL)';
    if (/timeout/i.test(erreur?.name || '') || /timeout|timed out/i.test(erreur?.message || '')) {
        return 'annuaire injoignable (délai dépassé)';
    }
    if (
        erreur?.name === 'ConfidentialityRequiredError' ||
        erreur?.name === 'StrongAuthRequiredError'
    ) {
        return "l'annuaire exige une connexion chiffrée (ldaps:// ou LDAP_SSL=1)";
    }
    return (erreur?.name || 'Erreur') + ' : ' + (erreur?.message || erreur);
};

// Client connecté (et passé en TLS si demandé) : rien n'est envoyé tant que le TLS n'est pas établi
const ouvrir = async (cfg, options = {}) => {
    const client = new Client({
        url: cfg.url,
        timeout: DELAI_MS,
        connectTimeout: DELAI_MS,
        // ldapts passe en TLS dès que tlsOptions est fourni, même en ldap:// : seulement pour ldaps://
        ...(cfg.ldaps ? { tlsOptions: cfg.optionsTls } : {}),
        strictDN: true,
        ...options,
    });
    try {
        if (cfg.starttls) {
            await client.startTLS({ ...cfg.optionsTls });
        }
    } catch (erreur) {
        await fermer(client);
        throw erreur;
    }
    return client;
};

const fermer = async (client) => {
    try {
        await client.unbind();
    } catch {
        // connexion déjà fermée
    }
};

// ---- Opérations ----------------------------------------------------------------------------------------------------

// Vérifie le couple identifiant / mot de passe. Refus (false) si les identifiants sont faux ; une erreur de
// configuration, de réseau ou de certificat est journalisée avec sa cause, et vaut aussi refus.
const authentifier = async (identifiant, motDePasse) => {
    // Un bind avec mot de passe vide est un bind « non authentifié » que certains annuaires acceptent
    if (!identifiantValide(identifiant) || typeof motDePasse !== 'string' || motDePasse === '') {
        return false;
    }
    let client;
    try {
        const cfg = lireConfiguration();
        client = await ouvrir(cfg);
        await client.bind(nomConnexion(cfg, identifiant), motDePasse);
        journal.debug('Annuaire : authentification réussie pour ' + identifiant);
        return true;
    } catch (erreur) {
        if (erreur instanceof InvalidCredentialsError) {
            journal.debug('Annuaire : identifiants refusés pour ' + identifiant);
        } else {
            journal.error(
                'Annuaire : authentification impossible pour ' +
                    identifiant +
                    ' : ' +
                    causeErreur(erreur),
            );
        }
        return false;
    } finally {
        if (client) await fermer(client);
    }
};

// Groupes de l'utilisateur (DN des groupes, tableau), lus avec le compte de service ; null si l'utilisateur n'est pas
// dans l'annuaire. Lève une erreur (avec sa cause) si l'annuaire ne peut pas être lu.
const groupesUtilisateur = async (identifiant) => {
    if (!identifiantValide(identifiant)) return null;
    const cfg = lireConfiguration();
    let client;
    try {
        client = await ouvrir(cfg);
        await client.bind(nomCompteService(cfg), cfg.motDePasseService);
        let entrees;
        if (cfg.modeAD) {
            ({ searchEntries: entrees } = await client.search(cfg.baseDN, {
                scope: 'sub',
                filter:
                    '(&(objectClass=user)(userPrincipalName=' +
                    echapperValeurFiltre(nomConnexion(cfg, identifiant)) +
                    '))',
                attributes: ['memberOf'],
                sizeLimit: 2,
            }));
        } else {
            try {
                ({ searchEntries: entrees } = await client.search(nomConnexion(cfg, identifiant), {
                    scope: 'base',
                    attributes: ['memberOf'],
                }));
            } catch (erreur) {
                if (erreur instanceof NoSuchObjectError) return null;
                throw erreur;
            }
        }
        if (entrees.length === 0) return null;
        if (entrees.length > 1) {
            throw new Error('plusieurs comptes trouvés pour ' + identifiant);
        }
        const memberOf = entrees[0].memberOf;
        const groupes =
            memberOf === undefined ? [] : Array.isArray(memberOf) ? memberOf : [memberOf];
        return groupes.map(String);
    } catch (erreur) {
        const e = new Error(
            'Annuaire : groupes de ' + identifiant + ' illisibles : ' + causeErreur(erreur),
        );
        e.cause = erreur;
        throw e;
    } finally {
        if (client) await fermer(client);
    }
};

// Le groupe (DN complet, ex. « CN=aquariophiles,CN=Users,DC=exemple,DC=local ») correspond-il à la référence
// configurée dans l'application ? Référence acceptée, sans tenir compte de la casse ni des espaces après les virgules :
// le DN complet, son premier élément (« cn=aquariophiles ») ou le seul nom (« aquariophiles »). Une référence qui
// n'est qu'une partie d'un nom (« cn=aquario ») ne correspond pas.
const normaliserDN = (dn) =>
    String(dn)
        .trim()
        .toLowerCase()
        .replace(/\s*,\s*/g, ',')
        .replace(/\s*=\s*/g, '=');
const groupeCorrespond = (groupeDN, reference) => {
    if (!reference || !String(reference).trim()) return false;
    const groupe = normaliserDN(groupeDN);
    const ref = normaliserDN(reference);
    const premier = groupe.split(/(?<!\\),/)[0];
    const nom = premier.slice(premier.indexOf('=') + 1);
    return ref === groupe || ref === premier || ref === nom;
};

// ---- Diagnostic (outil d'exploitation) -----------------------------------------------------------------------------

const descriptionCertificat = (cert) => ({
    sujet: cert.subject?.CN || JSON.stringify(cert.subject),
    emetteur: cert.issuer?.CN || JSON.stringify(cert.issuer),
    nomsAlternatifs: cert.subjectaltname || '',
    valideDu: cert.valid_from,
    valideAu: cert.valid_to,
    empreinteSHA256: cert.fingerprint256,
});
const enPEM = (der) =>
    '-----BEGIN CERTIFICATE-----\n' +
    der
        .toString('base64')
        .match(/.{1,64}/g)
        .join('\n') +
    '\n-----END CERTIFICATE-----\n';

// Rapport sur la configuration et l'annuaire, sans aucun secret : chiffrement, certificat présenté et sa vérification,
// compte de service, et (si un identifiant est donné) groupes de cet utilisateur.
// options.exporterCA : chemin où écrire le certificat racine présenté par l'annuaire (format PEM).
const diagnostiquer = async (identifiant, options = {}) => {
    const rapport = { etapes: [] };
    const etape = (nom, ok, detail) => rapport.etapes.push({ nom, ok, detail });
    let cfg;
    try {
        cfg = lireConfiguration();
    } catch (erreur) {
        etape('configuration', false, causeErreur(erreur));
        return rapport;
    }
    rapport.configuration = {
        adresse: cfg.url,
        type: cfg.modeAD
            ? 'Active Directory / Synology Directory Server (LDAP_ISWINAD=1)'
            : 'OpenLDAP / Synology LDAP Server (LDAP_ISWINAD=0)',
        chiffrement: cfg.ldaps
            ? 'TLS (ldaps://)'
            : cfg.starttls
              ? 'STARTTLS (LDAP_SSL=1)'
              : 'AUCUN : mots de passe en clair',
        verificationCertificat:
            cfg.ldaps || cfg.starttls ? (cfg.verifier ? 'oui' : 'NON (LDAP_TLS_VERIFY=0)') : '-',
        autoriteFournie: cfg.fichierCA || '(autorités du système)',
        domaine: cfg.modeAD ? cfg.domaine : '-',
        baseDN: cfg.baseDN,
        compteService: nomCompteService(cfg),
    };
    etape('configuration', true, 'lue');

    // Certificat présenté (lu sans vérification, puis vérifié séparément)
    if (cfg.ldaps || cfg.starttls) {
        let presente = null;
        const lecture = { ...cfg, optionsTls: { ...cfg.optionsTls, rejectUnauthorized: false } };
        let client;
        try {
            client = await ouvrir(lecture, {
                createSecureConnection: (...args) => {
                    const socket = tls.connect(...args);
                    socket.once('secureConnect', () => {
                        presente = {
                            cert: socket.getPeerCertificate(true),
                            autorise: socket.authorized,
                            erreur: socket.authorizationError,
                        };
                    });
                    return socket;
                },
            });
            if (cfg.ldaps)
                await client
                    .search('', { scope: 'base', attributes: ['namingContexts'] })
                    .catch(() => {});
        } catch (erreur) {
            etape('connexion TLS', false, causeErreur(erreur));
            return rapport;
        } finally {
            if (client) await fermer(client);
        }
        if (presente) {
            rapport.certificat = descriptionCertificat(presente.cert);
            let racine = presente.cert;
            while (racine.issuerCertificate && racine.issuerCertificate !== racine)
                racine = racine.issuerCertificate;
            rapport.certificat.autoriteRacine = racine.subject?.CN || '';
            rapport.certificat.empreinteRacineSHA256 = racine.fingerprint256;
            if (options.exporterCA && racine.raw) {
                fs.writeFileSync(options.exporterCA, enPEM(racine.raw));
                rapport.certificat.racineExportee = options.exporterCA;
            }
        }
        // Vérification complète (autorités du système + LDAP_TLS_CA_FILE, nom du serveur)
        try {
            const verifie = { ...cfg, optionsTls: { ...cfg.optionsTls, rejectUnauthorized: true } };
            const c = await ouvrir(verifie);
            if (cfg.ldaps) await c.search('', { scope: 'base', attributes: ['namingContexts'] });
            await fermer(c);
            etape(
                'certificat vérifié',
                true,
                'autorité reconnue et nom du serveur présent dans le certificat',
            );
        } catch (erreur) {
            etape('certificat vérifié', false, causeErreur(erreur));
        }
    } else {
        etape(
            'chiffrement',
            false,
            'connexion sans chiffrement : les mots de passe circulent en clair',
        );
    }

    // Compte de service
    let client;
    try {
        client = await ouvrir(cfg);
        await client.bind(nomCompteService(cfg), cfg.motDePasseService);
        etape('compte de service', true, 'connexion réussie');
    } catch (erreur) {
        etape(
            'compte de service',
            false,
            erreur instanceof InvalidCredentialsError
                ? 'LDAP_USER / LDAP_PASSWORD refusés'
                : causeErreur(erreur),
        );
        if (client) await fermer(client);
        return rapport;
    }
    await fermer(client);

    if (identifiant) {
        try {
            const groupes = await groupesUtilisateur(identifiant);
            if (groupes === null)
                etape('utilisateur', false, identifiant + " introuvable dans l'annuaire");
            else {
                rapport.groupes = groupes;
                etape(
                    'utilisateur',
                    true,
                    identifiant + ' trouvé, ' + groupes.length + ' groupe(s)',
                );
            }
        } catch (erreur) {
            etape('utilisateur', false, erreur.message);
        }
    }
    return rapport;
};

module.exports = {
    configurerJournal,
    echapperValeurDN,
    echapperValeurFiltre,
    identifiantValide,
    authentifier,
    groupesUtilisateur,
    groupeCorrespond,
    diagnostiquer,
};
