// Schémas des entrées des routes de controllers/tenues.js (types et application : helpers/validation.js)
const {
    z,
    id,
    entier,
    nombre,
    booleen,
    texte,
    date,
    facultatif,
} = require('../helpers/validation');

exports.addCatalogue = z.object({
    idMaterielCatalogue: facultatif(id()),
    idFournisseur: facultatif(id()),
    stockCatalogueTenue: facultatif(entier()),
    stockAlerteCatalogueTenue: facultatif(entier()),
});

exports.updateCatalogue = z.object({
    idMaterielCatalogue: facultatif(id()),
    idFournisseur: facultatif(id()),
    stockCatalogueTenue: facultatif(entier()),
    stockAlerteCatalogueTenue: facultatif(entier()),
    idCatalogueTenue: id(),
});

exports.deleteCatalogue = z.object({
    idCatalogueTenue: id(),
});

exports.addAffectations = z.object({
    idExterne: facultatif(id()),
    nomPrenomExterne: facultatif(texte(100)),
    mailExterne: facultatif(texte(100)),
    idMaterielCatalogue: facultatif(id()),
    dateAffectation: facultatif(date()),
    dateRetour: facultatif(date()),
    notifPersonne: facultatif(entier()),
});

exports.updateAffectations = z.object({
    idExterne: facultatif(id()),
    nomPrenomExterne: facultatif(texte(100)),
    mailExterne: facultatif(texte(100)),
    idMaterielCatalogue: facultatif(id()),
    dateAffectation: facultatif(date()),
    dateRetour: facultatif(date()),
    notifPersonne: facultatif(entier()),
    idTenue: id(),
    idMaterielCatalogueInitial: facultatif(id()),
});

exports.plannifierRetourMassifTenue = z.object({
    idExterne: id(),
    dateRetour: facultatif(date()),
});

exports.deleteAffectations = z.object({
    idTenue: id(),
    reintegration: facultatif(booleen()),
});

exports.deleteMassifAffectations = z.object({
    idExterne: id(),
});

exports.reponseDemandeRemplacement = z.object({
    idTenue: id(),
    reponseBinaire: facultatif(booleen()),
    reponseDetails: facultatif(texte()),
});

exports.reponseDemandePret = z.object({
    idTenue: id(),
    reponseBinaire: facultatif(booleen()),
    reponseDetails: facultatif(texte()),
    dateAffectation: facultatif(date()),
    dateRetour: facultatif(date()),
    decompteStock: facultatif(booleen()),
});

exports.addCautions = z.object({
    idExterne: facultatif(id()),
    nomPrenomExterne: facultatif(texte(100)),
    mailExterne: facultatif(texte(100)),
    montantCaution: facultatif(nombre()),
    dateEmissionCaution: facultatif(date()),
    dateExpirationCaution: facultatif(date()),
    detailsMoyenPaiement: facultatif(texte()),
});

exports.updateCautions = z.object({
    idExterne: facultatif(id()),
    nomPrenomExterne: facultatif(texte(100)),
    mailExterne: facultatif(texte(100)),
    montantCaution: facultatif(nombre()),
    dateEmissionCaution: facultatif(date()),
    dateExpirationCaution: facultatif(date()),
    detailsMoyenPaiement: facultatif(texte()),
    idCaution: id(),
});

exports.deleteCautions = z.object({
    idCaution: id(),
});
