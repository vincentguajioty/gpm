// Schémas des entrées des routes de controllers/vehicules.js (types et application : helpers/validation.js)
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

exports.getOneVehicule = z.object({
    idVehicule: id(),
});

exports.addVehicule = z.object({
    libelleVehicule: facultatif(texte(100)),
});

exports.updateVehicule = z.object({
    libelleVehicule: facultatif(texte(100)),
    immatriculation: facultatif(texte(15)),
    marqueModele: facultatif(texte(100)),
    idLieu: facultatif(id()),
    nbPlaces: facultatif(entier()),
    dimensions: facultatif(texte(10)),
    idVehiculesType: facultatif(id()),
    idNotificationEnabled: facultatif(id()),
    idResponsable: facultatif(id()),
    dateAchat: facultatif(date()),
    assuranceNumero: facultatif(texte(50)),
    climatisation: facultatif(entier()),
    signaletiqueOrange: facultatif(entier()),
    signaletiqueBleue: facultatif(entier()),
    signaletique2tons: facultatif(entier()),
    signaletique3tons: facultatif(entier()),
    pmv: facultatif(entier()),
    fleche: facultatif(entier()),
    nbCones: facultatif(entier()),
    poidsVehicule: facultatif(nombre()),
    priseAlimentation220: facultatif(entier()),
    remarquesVehicule: facultatif(texte(500)),
    idVehiculesEtat: facultatif(id()),
    idCarburant: facultatif(id()),
    idPneumatiqueAvant: facultatif(id()),
    idPneumatiqueArriere: facultatif(id()),
    dimensionPneuAvant: facultatif(texte(15)),
    dimensionPneuArriere: facultatif(texte(15)),
    pressionPneuAvant: facultatif(nombre()),
    pressionPneuArriere: facultatif(nombre()),
    affichageSyntheseDesinfections: facultatif(entier()),
    affichageSyntheseHealth: facultatif(entier()),
    dispoBenevoles: facultatif(entier()),
    idVehicule: id(),
});

exports.deleteVehicule = z.object({
    idVehicule: id(),
});

exports.uploadVehiculeAttachedQuery = z.object({
    idVehicule: id(),
});

exports.updateMetaDataVehicule = z.object({
    idDocVehicules: id(),
    nomDocVehicule: facultatif(texte(100)),
    dateDocVehicule: facultatif(date()),
    idTypeDocument: facultatif(id()),
});

exports.dropVehiculeDocument = z.object({
    idDocVehicules: id(),
});

exports.addReleveKM = z.object({
    dateReleve: facultatif(date()),
    releveKilometrique: facultatif(entier()),
    idPersonne: facultatif(id()),
    idVehicule: facultatif(id()),
});

exports.updateReleveKM = z.object({
    dateReleve: facultatif(date()),
    releveKilometrique: facultatif(entier()),
    idPersonne: facultatif(id()),
    idReleve: id(),
});

exports.deleteReleveKM = z.object({
    idReleve: id(),
});

exports.addMaintenancePonctuelle = z.object({
    dateMaintenance: facultatif(date()),
    idTypeMaintenance: facultatif(id()),
    idExecutant: facultatif(id()),
    detailsMaintenance: facultatif(texte(500)),
    releveKilometrique: facultatif(entier()),
    idVehicule: facultatif(id()),
});

exports.updateMaintenancePonctuelle = z.object({
    dateMaintenance: facultatif(date()),
    idTypeMaintenance: facultatif(id()),
    idExecutant: facultatif(id()),
    detailsMaintenance: facultatif(texte(500)),
    releveKilometrique: facultatif(entier()),
    idMaintenance: id(),
});

exports.deleteMaintenancePonctuelle = z.object({
    idMaintenance: id(),
});

exports.addMaintenanceReguliere = z.object({
    dateHealth: facultatif(date()),
    idPersonne: facultatif(id()),
    releveKilometrique: facultatif(entier()),
    idVehicule: facultatif(id()),
    checks: facultatif(
        liste(
            objet({
                idHealthType: facultatif(id()),
                remarquesCheck: facultatif(texte()),
            }),
        ),
    ),
});

exports.updateMaintenanceReguliere = z.object({
    dateHealth: facultatif(date()),
    idPersonne: facultatif(id()),
    releveKilometrique: facultatif(entier()),
    idVehiculeHealth: id(),
    checks: facultatif(
        liste(
            objet({
                idHealthType: facultatif(id()),
                remarquesCheck: facultatif(texte()),
            }),
        ),
    ),
    idVehicule: facultatif(id()),
});

exports.deleteMaintenanceReguliere = z.object({
    idVehiculeHealth: id(),
});

exports.updateMaintenanceReguliereAlertes = z.object({
    idVehicule: id(),
    typesMaintenance: facultatif(
        liste(
            objet({
                frequenceHealth: facultatif(entier()),
                value: facultatif(id()),
            }),
        ),
    ),
});

exports.addDesinfection = z.object({
    dateDesinfection: facultatif(date()),
    idExecutant: facultatif(id()),
    remarquesDesinfection: facultatif(texte()),
    idVehicule: facultatif(id()),
    idVehiculesDesinfectionsType: facultatif(id()),
});

exports.updateDesinfection = z.object({
    dateDesinfection: facultatif(date()),
    idExecutant: facultatif(id()),
    remarquesDesinfection: facultatif(texte()),
    idVehiculesDesinfectionsType: facultatif(id()),
    idVehiculesDesinfection: id(),
    idVehicule: facultatif(id()),
});

exports.deleteDesinfection = z.object({
    idVehiculesDesinfection: id(),
});

exports.updateDesinfectionAlertes = z.object({
    idVehicule: id(),
    typesDesinfection: facultatif(
        liste(
            objet({
                frequenceDesinfection: facultatif(entier()),
                value: facultatif(id()),
            }),
        ),
    ),
});

exports.addCGdetails = z.object({
    idChamp: facultatif(id()),
    idVehicule: facultatif(id()),
    detailsChamps: facultatif(texte(100)),
});

exports.updateCGdetails = z.object({
    idChamp: facultatif(id()),
    detailsChamps: facultatif(texte(100)),
    idVehiculeChampCG: id(),
});

exports.vehiculesDetailCGDelete = z.object({
    idVehiculeChampCG: facultatif(id()),
});

exports.getVehiculesAlertes = z.object({
    idVehicule: facultatif(id()),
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
    idVehiculesAlertesEtat: facultatif(id()),
});

exports.createAlerte = z.object({
    nomDeclarant: facultatif(texte()),
    mailDeclarant: facultatif(texte()),
    idVehicule: facultatif(id()),
    messageAlerteVehicule: facultatif(texte()),
});

exports.getOneVehiculesStock = z.object({
    idVehiculesStock: id(),
});

exports.addVehiculesStock = z.object({
    idMaterielCatalogue: facultatif(id()),
    idFournisseur: facultatif(id()),
    quantiteVehiculesStock: facultatif(entier()),
    quantiteAlerteVehiculesStock: facultatif(entier()),
    peremptionVehiculesStock: facultatif(date()),
    peremptionAnticipationVehiculesStock: facultatif(entier()),
    commentairesVehiculesStock: facultatif(texte()),
});

exports.updateVehiculesStock = z.object({
    idMaterielCatalogue: facultatif(id()),
    idFournisseur: facultatif(id()),
    quantiteVehiculesStock: facultatif(entier()),
    quantiteAlerteVehiculesStock: facultatif(entier()),
    peremptionVehiculesStock: facultatif(date()),
    peremptionAnticipationVehiculesStock: facultatif(entier()),
    commentairesVehiculesStock: facultatif(texte()),
    idVehiculesStock: id(),
});

exports.deleteVehiculeStock = z.object({
    idVehiculesStock: id(),
});
