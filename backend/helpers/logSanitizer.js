// Repris de Neptune ; ajout GPM : « aeskey » (clé du coffre des fournisseurs, fournisseursAes.js).
// Prépare le corps d'une requête pour les journaux :
// - masque les valeurs sensibles (mots de passe, jetons, codes MFA, codes publics...)
// - tronque les chaînes longues (fichiers en base64, textes volumineux) et les tableaux trop grands

const MASQUE = '[masqué]';
const CLES_SENSIBLES =
    /(pwd|password|passe|mdp|secret|token|mfa|captcha|updatecode|publiccode|tempkey|apikey|aeskey|authorization|referencepublique)/i;
const CLES_SENSIBLES_EXACTES = new Set(['confirmation']);

const LONGUEUR_MAX_CHAINE = 500;
const NOMBRE_MAX_ELEMENTS = 50;
const PROFONDEUR_MAX = 6;

const cleEstSensible = (cle) =>
    CLES_SENSIBLES.test(cle) || CLES_SENSIBLES_EXACTES.has(String(cle).toLowerCase());

const nettoyer = (valeur, profondeur) => {
    if (valeur === null || valeur === undefined) {
        return valeur;
    }

    if (typeof valeur === 'string') {
        return valeur.length > LONGUEUR_MAX_CHAINE
            ? valeur.substring(0, LONGUEUR_MAX_CHAINE) + '…[' + valeur.length + ' caractères]'
            : valeur;
    }

    if (typeof valeur !== 'object') {
        return valeur;
    }

    if (profondeur >= PROFONDEUR_MAX) {
        return '[…]';
    }

    if (Array.isArray(valeur)) {
        const resultat = valeur
            .slice(0, NOMBRE_MAX_ELEMENTS)
            .map((element) => nettoyer(element, profondeur + 1));
        if (valeur.length > NOMBRE_MAX_ELEMENTS) {
            resultat.push('[+' + (valeur.length - NOMBRE_MAX_ELEMENTS) + ' éléments]');
        }
        return resultat;
    }

    const resultat = {};
    for (const [cle, contenu] of Object.entries(valeur)) {
        resultat[cle] = cleEstSensible(cle) ? MASQUE : nettoyer(contenu, profondeur + 1);
    }
    return resultat;
};

const corpsRequetePourLog = (corps) => {
    try {
        return JSON.stringify(nettoyer(corps, 0));
    } catch {
        return '[corps de requête non journalisable]';
    }
};

module.exports = {
    corpsRequetePourLog,
};
