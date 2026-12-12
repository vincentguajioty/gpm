// Schémas des entrées des routes de controllers/referentiels.js (types et application : helpers/validation.js)
const { z, id, entier, texte, liste, objet, facultatif } = require('../helpers/validation');

exports.getOneReferentiel = z.object({
    idTypeLot: id(),
});

exports.addReferentiel = z.object({
    libelleTypeLot: facultatif(texte(100)),
});

exports.getCatalogueForReferentielForm = z.object({
    idTypeLot: facultatif(id()),
});

exports.updateReferentiel = z.object({
    libelleTypeLot: facultatif(texte(100)),
    idTypeLot: id(),
    catalogue: facultatif(
        liste(
            objet({
                idMaterielCatalogue: facultatif(id()),
                quantiteReferentiel: facultatif(entier()),
                obligatoire: facultatif(entier()),
                commentairesReferentiel: facultatif(texte(500)),
            }),
        ),
    ),
});

exports.deleteReferentiel = z.object({
    idTypeLot: id(),
});
