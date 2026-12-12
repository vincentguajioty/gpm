// Schémas des entrées des routes de controllers/connexion.js (types et application : helpers/validation.js)
const { z, id, texte, objet, facultatif } = require('../helpers/validation');

exports.login = z.object({
    identifiant: facultatif(texte(100)),
    motDePasse: facultatif(texte()),
    reCaptchaToken: facultatif(texte()),
    mfa: facultatif(texte()),
    nouveauMotDePasse: facultatif(texte()),
});

exports.pwdReinitRequest = z.object({
    identifiant: facultatif(texte(100)),
    mailPersonne: facultatif(texte(100)),
});

exports.pwdReinitValidate = z.object({
    token: facultatif(texte()),
    nouveauMotDePasse: facultatif(texte()),
});

exports.refreshToken = z.object({
    refreshToken: facultatif(texte()),
});

exports.dropSession = z.object({
    jwtToken: facultatif(texte()),
});

exports.updatePassword = z.object({
    oldPwd: facultatif(texte()),
    newPwd: facultatif(texte()),
});

exports.blackListSession = z.object({
    idSession: facultatif(id()),
});

exports.contactDeveloppeur = z.object({
    messageFromFront: objet({}),
});

exports.pwdReinitAdmin = z.object({
    idPersonne: id(),
});

exports.delegate = z.object({
    idPersonne: facultatif(id()),
});
