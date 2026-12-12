// Schémas des entrées des routes de controllers/lotsConsommation.js (types et application : helpers/validation.js)
const { z, id, texte, date, facultatif } = require('../helpers/validation');

exports.getOneConso = z.object({
    idConsommation: id(),
});

exports.createConso = z.object({
    nomDeclarantConsommation: facultatif(texte()),
    dateConsommation: facultatif(date()),
    evenementConsommation: facultatif(texte()),
});

exports.decompterActionDefaut = z.object({
    idConsommationMateriel: facultatif(id()),
});

exports.annulerTouteAction = z.object({
    idConsommationMateriel: id(),
});

exports.decompterToutesActionsDefaut = z.object({
    idConsommation: facultatif(id()),
});

exports.lotsConsommationsDelete = z.object({
    idConsommation: facultatif(id()),
});
