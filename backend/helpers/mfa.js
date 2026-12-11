const OTPAuth = require('otpauth');

// Codes TOTP (RFC 6238) compatibles avec les applications d'authentification : SHA1, 6 chiffres, 30 secondes
const PARAMETRES_TOTP = { algorithm: 'SHA1', digits: 6, period: 30 };
// Tolérance de ± 1 période (30 s) pour le décalage d'horloge du téléphone
const FENETRE_TOLERANCE = 1;
// Secret de 160 bits, stocké en base32 majuscule sans espace (32 caractères)
const TAILLE_SECRET_OCTETS = 20;

const FORMAT_SECRET = /^[A-Z2-7]{32}$/;
const FORMAT_CODE = /^\d{6}$/;

const totpDepuisSecret = (secret, options = {}) => {
    return new OTPAuth.TOTP({
        ...PARAMETRES_TOTP,
        ...options,
        secret: OTPAuth.Secret.fromBase32(secret),
    });
};

// Nouveau secret à enregistrer en base (mfaSecret) avant l'enrôlement
const genererSecret = () => {
    return new OTPAuth.Secret({ size: TAILLE_SECRET_OCTETS }).base32;
};

// URL otpauth:// affichée en QR code pour l'enrôlement dans l'application d'authentification
const urlEnrolement = (secret, compte, emetteur) => {
    return totpDepuisSecret(secret, { issuer: emetteur || '', label: compte || '' }).toString();
};

// Vérifie un code saisi : faux pour toute valeur inattendue (secret absent, code non numérique…), sans lever d'erreur.
// Les espaces sont tolérés dans la saisie (« 123 456 »).
const codeValide = (secret, code) => {
    if (typeof secret !== 'string' || !FORMAT_SECRET.test(secret)) {
        return false;
    }
    if (typeof code !== 'string') {
        return false;
    }
    const saisie = code.replace(/\s+/g, '');
    if (!FORMAT_CODE.test(saisie)) {
        return false;
    }
    return totpDepuisSecret(secret).validate({ token: saisie, window: FENETRE_TOLERANCE }) !== null;
};

module.exports = {
    genererSecret,
    urlEnrolement,
    codeValide,
};
