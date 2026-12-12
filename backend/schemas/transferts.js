// Schémas des entrées des routes de controllers/transferts.js (types et application : helpers/validation.js)
const { z, id, entier, facultatif } = require('../helpers/validation');

exports.getReservesOpeForOneTransfert = z.object({
    idMaterielCatalogue: facultatif(id()),
});

exports.opererTransfertReserveLot = z.object({
    idElement: id(),
    idReserveElement: id(),
    qttTransfert: facultatif(entier()),
});
