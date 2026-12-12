// Schémas des entrées des événements socket (socketIO.js) ; types et application : helpers/validation.js.
// Les événements « *_join » reçoivent un nom de salle, vérifié par salleValide (préfixe imposé suivi d'un identifiant) :
// pas de schéma. Les contrôles existants de socketIO.js (identifiants, quantité, étape de la consommation) sont
// conservés : le schéma s'applique avant eux.
const { z, id, entier, texte, date, objet, facultatif } = require('../helpers/validation');

// ---- Inventaires ----
// Élément d'inventaire : rediffusé tel quel aux autres participants, qui remplacent leur ligne par celui-ci ; les
// champs non vérifiés (libellé, quantités et péremption avant inventaire…) sont donc conservés.
exports.lot_inventaire_update = objet({
    idInventaire: id(),
    idElement: id(),
    quantiteInventoriee: facultatif(entier()),
    peremptionInventoriee: facultatif(date()),
});

exports.lot_inventaire_demandePopullationPrecedente = z.object({
    idInventaire: id(),
});

exports.lot_inventaire_validate = z.object({
    idInventaire: id(),
    commentaire: facultatif(texte(500)),
});

exports.reserve_inventaire_update = objet({
    idReserveInventaire: id(),
    idReserveElement: id(),
    quantiteInventoriee: facultatif(entier()),
    peremptionInventoriee: facultatif(date()),
});

exports.reserve_inventaire_demandePopullationPrecedente = z.object({
    idReserveInventaire: id(),
});

exports.reserve_inventaire_validate = z.object({
    idReserveInventaire: id(),
    commentaire: facultatif(texte(500)),
});

// ---- Consommations (espace public) ----
exports.consommation_addElement = z.object({
    idConsommation: id(),
    idLot: id(),
    idMaterielCatalogue: id(),
    quantiteConsommation: entier(),
});

exports.consommation_updateElement = z.object({
    idConsommation: id(),
    idConsommationMateriel: id(),
    idLot: id(),
    idMaterielCatalogue: id(),
    quantiteConsommation: entier(),
});

exports.consommation_deleteElement = z.object({
    idConsommation: id(),
    idConsommationMateriel: id(),
});

exports.consommation_terminerSaisie = z.object({
    idConsommation: id(),
    commentairesConsommation: facultatif(texte()),
});

exports.consommation_updateRecond = z.object({
    idConsommation: id(),
    idConsommationMateriel: id(),
    idConteneur: facultatif(id()),
});

exports.consommation_terminerReconditionnement = z.object({
    idConsommation: id(),
    commentairesConsommation: facultatif(texte()),
});
