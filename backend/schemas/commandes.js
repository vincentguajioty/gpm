// Schémas des entrées des routes de controllers/commandes.js (types et application : helpers/validation.js)
const {
    z,
    id,
    entier,
    nombre,
    texte,
    date,
    liste,
    objet,
    facultatif,
} = require('../helpers/validation');

exports.getOneCommande = z.object({
    idCommande: id(),
});

exports.addCommande = z.object({
    nomCommande: facultatif(texte()),
});

exports.addComment = z.object({
    idCommande: facultatif(id()),
    comment: facultatif(texte()),
});

exports.abandonnerCommande = z.object({
    idCommande: id(),
});

exports.commandesDelete = z.object({
    idCommande: facultatif(id()),
});

exports.updateInfoGenerales = z.object({
    nomCommande: facultatif(texte()),
    idCentreDeCout: facultatif(id()),
    idFournisseur: facultatif(id()),
    idLieuLivraison: facultatif(id()),
    remarquesGenerales: facultatif(texte()),
    idCommande: id(),
    idDemandeur: facultatif(
        liste(
            objet({
                value: facultatif(id()),
            }),
        ),
    ),
    idObservateur: facultatif(
        liste(
            objet({
                value: facultatif(id()),
            }),
        ),
    ),
    idAffectee: facultatif(
        liste(
            objet({
                value: facultatif(id()),
            }),
        ),
    ),
});

exports.addMateriels = z.object({
    idCommande: facultatif(id()),
    idMaterielCatalogue: facultatif(id()),
    quantiteCommande: facultatif(entier()),
    referenceProduitFournisseur: facultatif(texte(500)),
    remiseProduit: facultatif(nombre()),
    prixProduitHT: facultatif(nombre()),
    taxeProduit: facultatif(nombre()),
    prixProduitTTC: facultatif(nombre()),
    remarqueArticle: facultatif(texte(500)),
});

exports.updateMateriels = z.object({
    idCommandeMateriel: id(),
    idMaterielCatalogue: facultatif(id()),
    quantiteCommande: facultatif(entier()),
    referenceProduitFournisseur: facultatif(texte(500)),
    remiseProduit: facultatif(nombre()),
    prixProduitHT: facultatif(nombre()),
    taxeProduit: facultatif(nombre()),
    prixProduitTTC: facultatif(nombre()),
    remarqueArticle: facultatif(texte(500)),
    idCommande: facultatif(id()),
});

exports.removeMateriels = z.object({
    idCommandeMateriel: id(),
    idCommande: facultatif(id()),
});

exports.demandeValidation = z.object({
    idCommande: id(),
});

exports.updateRemarquesValidation = z.object({
    remarquesValidation: facultatif(texte(1000)),
    idCommande: id(),
});

exports.rejeterCommande = z.object({
    idCommande: id(),
});

exports.approuverCommande = z.object({
    idCommande: id(),
});

exports.updatePassageCommande = z.object({
    numCommandeFournisseur: facultatif(texte(50)),
    datePassage: facultatif(date()),
    dateLivraisonPrevue: facultatif(date()),
    idCommande: id(),
});

exports.passerCommande = z.object({
    idCommande: id(),
});

exports.updateInfosLivraison = z.object({
    dateLivraisoneffective: facultatif(date()),
    remarquesLivraison: facultatif(texte(1000)),
    idCommande: id(),
});

exports.livraisonOKCommande = z.object({
    idCommande: id(),
});

exports.livraisonSAVCommande = z.object({
    idCommande: id(),
});

exports.transfertManuel = z.object({
    idCommandeMateriel: id(),
});

exports.cloreCommande = z.object({
    idCommande: id(),
});

exports.getReservesOpeForOneIntegration = z.object({
    idMaterielCatalogue: facultatif(id()),
});

exports.enregistrerTransfertOPE = z.object({
    idCommandeMateriel: id(),
    qttTransfert: facultatif(entier()),
    idReserveElement: id(),
    peremptionCmd: facultatif(date()),
});

exports.getReservesTenForOneIntegration = z.object({
    idMaterielCatalogue: facultatif(id()),
});

exports.enregistrerTransfertTEN = z.object({
    idCommandeMateriel: id(),
    qttTransfert: facultatif(entier()),
    idCatalogueTenue: id(),
});

exports.getReservesVehiculesForOneIntegration = z.object({
    idMaterielCatalogue: facultatif(id()),
});

exports.enregistrerTransfertVehicules = z.object({
    idCommandeMateriel: id(),
    qttTransfert: facultatif(entier()),
    idVehiculesStock: id(),
    peremptionCmd: facultatif(date()),
});

exports.getReservesVhfForOneIntegration = z.object({
    idMaterielCatalogue: facultatif(id()),
});

exports.enregistrerTransfertVhf = z.object({
    idCommandeMateriel: id(),
    qttTransfert: facultatif(entier()),
    idVhfStock: id(),
    peremptionCmd: facultatif(date()),
});

exports.uploadCommandesAttachedQuery = z.object({
    idCommande: id(),
});

exports.updateMetaDataCommandes = z.object({
    idDocCommande: id(),
    nomDocCommande: facultatif(texte(100)),
    dateDocCommande: facultatif(date()),
    idTypeDocument: facultatif(id()),
});

exports.dropCommandesDocument = z.object({
    idDocCommande: id(),
});
