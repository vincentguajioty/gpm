// Schémas des entrées des routes de controllers/tenuesAccesPublic.js (types et application : helpers/validation.js)
const { z, id, texte, date, liste, objet, facultatif } = require('../helpers/validation');

exports.requestAuthentification = z.object({
    mailDemandeur: facultatif(texte(100)),
});

exports.authenticateWithCode = z.object({
    mailDemandeur: facultatif(texte(100)),
    codeUnique: facultatif(texte(9)),
});

exports.demandeRemplacement = z.object({
    idTenue: id(),
    motif: facultatif(texte()),
});

exports.demandePret = z.object({
    idExterne: facultatif(id()),
    elementsDemandes: facultatif(
        liste(
            objet({
                value: facultatif(id()),
            }),
        ),
    ),
    dateAffectation: facultatif(date()),
    dateRetour: facultatif(date()),
    motif: facultatif(texte()),
});
