// Schémas des entrées des routes de controllers/lots.js (types et application : helpers/validation.js)
const {
    z,
    id,
    entier,
    booleen,
    texte,
    date,
    liste,
    objet,
    facultatif,
} = require('../helpers/validation');

exports.getOneLot = z.object({
    idLot: id(),
});

exports.addLot = z.object({
    libelleLot: facultatif(texte(100)),
    idNotificationEnabled: facultatif(id()),
    idLotsEtat: facultatif(id()),
    dateDernierInventaire: facultatif(date()),
    frequenceInventaire: facultatif(entier()),
});

exports.duplicateLot = z.object({
    idLot: facultatif(id()),
    libelleLot: facultatif(texte(100)),
});

exports.importRef = z.object({
    importArray: facultatif(
        liste(
            objet({
                idEmplacement: facultatif(id()),
                quantite: facultatif(entier()),
                idMaterielCatalogue: facultatif(id()),
                quantiteAlerte: facultatif(entier()),
                peremption: facultatif(date()),
            }),
        ),
    ),
    idLot: facultatif(id()),
});

exports.updateLot = z.object({
    idLot: id(),
    libelleLot: facultatif(texte(100)),
    idTypeLot: facultatif(id()),
    idNotificationEnabled: facultatif(id()),
    idLieu: facultatif(id()),
    idPersonne: facultatif(id()),
    dateDernierInventaire: facultatif(date()),
    frequenceInventaire: facultatif(entier()),
    commentairesLots: facultatif(texte(500)),
    idVehicule: facultatif(id()),
    idLotsEtat: facultatif(id()),
    dispoBenevoles: facultatif(entier()),
});

exports.lotsDelete = z.object({
    idLot: facultatif(id()),
});

exports.getOneInventaireForDisplay = z.object({
    idInventaire: id(),
});

exports.startInventaire = z.object({
    idLot: id(),
    dateInventaire: facultatif(date()),
    idPersonne: facultatif(id()),
    isLastInventaire: facultatif(booleen()),
});

exports.getArborescenceSacs = z.object({
    idInventaire: facultatif(id()),
});

exports.getAllElementsInventaireEnCours = z.object({
    idInventaire: facultatif(id()),
});

exports.lotsInventaireCancel = z.object({
    idInventaire: facultatif(id()),
});

exports.lotsInventaireDelete = z.object({
    idInventaire: facultatif(id()),
});

exports.getLotsAlertes = z.object({
    idLot: facultatif(id()),
});

exports.autoAffect = z.object({
    idAlerte: id(),
});

exports.affectationTier = z.object({
    idTraitant: facultatif(id()),
    idAlerte: id(),
});

exports.udpateStatut = z.object({
    idAlerte: id(),
    idLotsAlertesEtat: facultatif(id()),
});

exports.createAlerte = z.object({
    nomDeclarant: facultatif(texte()),
    mailDeclarant: facultatif(texte()),
    idLot: facultatif(id()),
    messageAlerteLot: facultatif(texte()),
});
