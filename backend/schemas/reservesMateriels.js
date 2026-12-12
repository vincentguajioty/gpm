// Schémas des entrées des routes de controllers/reservesMateriels.js (types et application : helpers/validation.js)
const { z, id, entier, texte, date, facultatif } = require('../helpers/validation');

exports.getReservesMateriels = z.object({
    filterIdConteneur: facultatif(id()),
});

exports.getOneReservesMateriel = z.object({
    idReserveElement: id(),
});

exports.addReservesMateriels = z.object({
    idMaterielCatalogue: facultatif(id()),
    idConteneur: facultatif(id()),
    idFournisseur: facultatif(id()),
    quantiteReserve: facultatif(entier()),
    quantiteAlerteReserve: facultatif(entier()),
    peremptionReserve: facultatif(date()),
    peremptionReserveAnticipation: facultatif(entier()),
    numeroSerie: facultatif(texte()),
    commentairesReserveElement: facultatif(texte(500)),
});

exports.updateReservesMateriels = z.object({
    idMaterielCatalogue: facultatif(id()),
    idConteneur: facultatif(id()),
    idFournisseur: facultatif(id()),
    quantiteReserve: facultatif(entier()),
    quantiteAlerteReserve: facultatif(entier()),
    peremptionReserve: facultatif(date()),
    peremptionReserveAnticipation: facultatif(entier()),
    commentairesReserveElement: facultatif(texte(500)),
    numeroSerie: facultatif(texte()),
    idReserveElement: id(),
});

exports.materielsReservesDelete = z.object({
    idReserveElement: facultatif(id()),
});
