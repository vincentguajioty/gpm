// Règle des mots de passe choisis par l'utilisateur (comptes locaux) et mots de passe provisoires.
const crypto = require('crypto');

const LONGUEUR_MINIMALE = 10;
const LONGUEUR_MAXIMALE = 1024;

// Message d'erreur si le mot de passe ne respecte pas la règle, sinon null
const erreurMotDePasse = (motDePasse, { identifiant, ancien } = {}) => {
    if (typeof motDePasse !== 'string' || motDePasse.length < LONGUEUR_MINIMALE) {
        return 'Le mot de passe doit contenir au moins ' + LONGUEUR_MINIMALE + ' caractères';
    }
    if (motDePasse.length > LONGUEUR_MAXIMALE) {
        return 'Le mot de passe est trop long';
    }
    if (identifiant && motDePasse.toLowerCase() === String(identifiant).toLowerCase()) {
        return "Le mot de passe ne doit pas être l'identifiant";
    }
    if (ancien && motDePasse === ancien) {
        return "Le nouveau mot de passe doit être différent de l'ancien";
    }
    return null;
};

// Mot de passe provisoire aléatoire, communiqué une seule fois à l'administrateur ; à changer à la première connexion.
// Alphabet sans caractères ambigus (0/O, 1/l/I).
const ALPHABET_MDP = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
const genererMotDePasseProvisoire = (longueur = 14) => {
    let mdp = '';
    for (let i = 0; i < longueur; i++) {
        mdp += ALPHABET_MDP[crypto.randomInt(ALPHABET_MDP.length)];
    }
    return mdp;
};

module.exports = {
    LONGUEUR_MINIMALE,
    erreurMotDePasse,
    genererMotDePasseProvisoire,
};
