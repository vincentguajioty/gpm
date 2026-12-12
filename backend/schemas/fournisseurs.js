// Schémas des entrées des routes de controllers/fournisseurs.js (types et application : helpers/validation.js)
const { z, id, texte, facultatif } = require('../helpers/validation');

exports.getOneFournisseur = z.object({
    idFournisseur: id(),
});

exports.addFournisseur = z.object({
    nomFournisseur: facultatif(texte(100)),
});

exports.updateFournisseur = z.object({
    idFournisseur: id(),
    nomFournisseur: facultatif(texte(100)),
    adresseFournisseur: facultatif(texte()),
    telephoneFournisseur: facultatif(texte(150)),
    mailFournisseur: facultatif(texte(100)),
    siteWebFournisseur: facultatif(texte()),
});

exports.deleteFournisseur = z.object({
    idFournisseur: id(),
});
