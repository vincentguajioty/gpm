// Schémas des entrées des routes de controllers/centresCouts.js (types et application : helpers/validation.js)
const { z, id, entier, nombre, texte, date, facultatif } = require('../helpers/validation');

exports.getOneCentre = z.object({
    idCentreDeCout: id(),
});

exports.addCentre = z.object({
    libelleCentreDecout: facultatif(texte(100)),
    commentairesCentreCout: facultatif(texte()),
    dateOuverture: facultatif(date()),
    dateFermeture: facultatif(date()),
});

exports.updateCentre = z.object({
    libelleCentreDecout: facultatif(texte(100)),
    commentairesCentreCout: facultatif(texte()),
    dateOuverture: facultatif(date()),
    dateFermeture: facultatif(date()),
    idCentreDeCout: id(),
});

exports.centreCoutsDelete = z.object({
    idCentreDeCout: facultatif(id()),
});

exports.addOperation = z.object({
    idCentreDeCout: facultatif(id()),
    dateOperation: facultatif(date()),
    libelleOperation: facultatif(texte()),
    montantEntrant: facultatif(nombre()),
    montantSortant: facultatif(nombre()),
    detailsMoyenTransaction: facultatif(texte()),
    idPersonne: facultatif(id()),
});

exports.updateOperation = z.object({
    idOperations: id(),
    dateOperation: facultatif(date()),
    libelleOperation: facultatif(texte()),
    montantEntrant: facultatif(nombre()),
    montantSortant: facultatif(nombre()),
    detailsMoyenTransaction: facultatif(texte()),
    idPersonne: facultatif(id()),
    idCentreDeCout: facultatif(id()),
});

exports.centreCoutsOperationsDelete = z.object({
    idOperations: facultatif(id()),
});

exports.addGerant = z.object({
    idCentreDeCout: facultatif(id()),
    idPersonne: facultatif(id()),
    montantMaxValidation: facultatif(entier()),
    depasseBudget: facultatif(entier()),
    validerClos: facultatif(entier()),
});

exports.updateGerant = z.object({
    idGerant: id(),
    idPersonne: facultatif(id()),
    montantMaxValidation: facultatif(entier()),
    depasseBudget: facultatif(entier()),
    validerClos: facultatif(entier()),
});

exports.centreCoutsGerantDelete = z.object({
    idGerant: facultatif(id()),
});

exports.integrerCommande = z.object({
    idCommande: id(),
    idCentreDeCout: facultatif(id()),
});

exports.refuserCommande = z.object({
    idCommande: id(),
    idCentreDeCout: facultatif(id()),
});

exports.recyclerCommande = z.object({
    idCommande: id(),
    idCentreDeCout: facultatif(id()),
});

exports.uploadCentreCoutsAttachedQuery = z.object({
    idCentreDeCout: id(),
});

exports.updateMetaDataCentreCouts = z.object({
    idDocCouts: id(),
    nomDocCouts: facultatif(texte(100)),
    dateDocCouts: facultatif(date()),
    idTypeDocument: facultatif(id()),
});

exports.dropCentreCoutsDocument = z.object({
    idDocCouts: id(),
});

exports.genererExport = z.object({
    idCentreDeCout: facultatif(id()),
});
