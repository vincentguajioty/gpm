// Schémas des entrées des routes de controllers/serveDocuments.js (types et application : helpers/validation.js)
const { z, texte, facultatif } = require('../helpers/validation');

exports.centresCouts = z.object({
    urlFichierDocCouts: facultatif(texte()),
});

exports.commandes = z.object({
    urlFichierDocCommande: facultatif(texte()),
});

exports.vehicules = z.object({
    urlFichierDocVehicule: facultatif(texte()),
});

exports.vhfCanaux = z.object({
    urlFichierDocCanalVHF: facultatif(texte()),
});

exports.vhfEquipements = z.object({
    urlFichierDocVHF: facultatif(texte()),
});

exports.vhfPlans = z.object({
    urlFichierDocPlanVHF: facultatif(texte()),
});

exports.temp = z.object({
    fileName: facultatif(texte()),
});
