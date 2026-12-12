// Schémas des entrées des routes de controllers/reservesConteneurs.js (types et application : helpers/validation.js)
const { z, id, entier, booleen, texte, date, facultatif } = require('../helpers/validation');

exports.getOneConteneur = z.object({
    idConteneur: id(),
});

exports.addConteneur = z.object({
    libelleConteneur: facultatif(texte(100)),
    dateDernierInventaire: facultatif(date()),
    frequenceInventaire: facultatif(entier()),
});

exports.updateConteneur = z.object({
    idLieu: facultatif(id()),
    libelleConteneur: facultatif(texte(100)),
    dateDernierInventaire: facultatif(date()),
    frequenceInventaire: facultatif(entier()),
    dispoBenevoles: facultatif(entier()),
    idConteneur: id(),
});

exports.reserveConteneurDelete = z.object({
    idConteneur: facultatif(id()),
});

exports.getOneInventaireForDisplay = z.object({
    idReserveInventaire: id(),
});

exports.startInventaire = z.object({
    idConteneur: id(),
    dateInventaire: facultatif(date()),
    idPersonne: facultatif(id()),
    isLastInventaire: facultatif(booleen()),
});

exports.getAllElementsInventaireEnCours = z.object({
    idReserveInventaire: facultatif(id()),
});

exports.reserveInventaireCancel = z.object({
    idReserveInventaire: facultatif(id()),
});

exports.reserveInventaireDelete = z.object({
    idReserveInventaire: facultatif(id()),
});
