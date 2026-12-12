// Schémas des entrées des routes de controllers/sacs.js (types et application : helpers/validation.js)
const { z, id, texte, facultatif } = require('../helpers/validation');

exports.getSacs = z.object({
    filterIdLot: facultatif(id()),
});

exports.getOneSac = z.object({
    idSac: id(),
});

exports.addSacs = z.object({
    libelleSac: facultatif(texte(100)),
    idLot: facultatif(id()),
    taille: facultatif(texte(100)),
    couleur: facultatif(texte(50)),
    idFournisseur: facultatif(id()),
});

exports.updateSacs = z.object({
    idSac: id(),
    libelleSac: facultatif(texte(100)),
    idLot: facultatif(id()),
    taille: facultatif(texte(100)),
    couleur: facultatif(texte(50)),
    idFournisseur: facultatif(id()),
});

exports.sacDelete = z.object({
    idSac: facultatif(id()),
});

exports.getEmplacementsOneSac = z.object({
    idSac: facultatif(id()),
});

exports.addEmplacement = z.object({
    libelleEmplacement: facultatif(texte(100)),
    idSac: facultatif(id()),
});

exports.updateEmplacement = z.object({
    idEmplacement: id(),
    libelleEmplacement: facultatif(texte(100)),
    idSac: facultatif(id()),
});

exports.emplacementDelete = z.object({
    idEmplacement: facultatif(id()),
});
