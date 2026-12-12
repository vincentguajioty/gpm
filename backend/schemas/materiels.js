// Schémas des entrées des routes de controllers/materiels.js (types et application : helpers/validation.js)
const { z, id, entier, texte, date, facultatif } = require('../helpers/validation');

exports.getMateriels = z.object({
    filterIdEmplacement: facultatif(id()),
});

exports.getOneMateriel = z.object({
    idElement: id(),
});

exports.addMateriels = z.object({
    idMaterielCatalogue: facultatif(id()),
    idEmplacement: facultatif(id()),
    idFournisseur: facultatif(id()),
    quantite: facultatif(entier()),
    quantiteAlerte: facultatif(entier()),
    peremption: facultatif(date()),
    peremptionAnticipation: facultatif(entier()),
    numeroSerie: facultatif(texte()),
    commentairesElement: facultatif(texte(500)),
    idMaterielsEtat: facultatif(id()),
});

exports.updateMateriels = z.object({
    idElement: id(),
    idMaterielCatalogue: facultatif(id()),
    idEmplacement: facultatif(id()),
    idFournisseur: facultatif(id()),
    quantite: facultatif(entier()),
    quantiteAlerte: facultatif(entier()),
    peremption: facultatif(date()),
    peremptionAnticipation: facultatif(entier()),
    numeroSerie: facultatif(texte()),
    commentairesElement: facultatif(texte(500)),
    idMaterielsEtat: facultatif(id()),
});

exports.materielsDelete = z.object({
    idElement: facultatif(id()),
});
