// Schémas des entrées des routes de controllers/settingsMetiers.js (types et application : helpers/validation.js)
const { z, id, entier, texte, date, facultatif } = require('../helpers/validation');

exports.addCategoriesMateriels = z.object({
    libelleCategorie: facultatif(texte(100)),
});

exports.updateCategoriesMateriels = z.object({
    libelleCategorie: facultatif(texte(100)),
    idCategorie: id(),
});

exports.deleteCategoriesMateriels = z.object({
    idCategorie: id(),
});

exports.addLieux = z.object({
    libelleLieu: facultatif(texte(100)),
    adresseLieu: facultatif(texte()),
    detailsLieu: facultatif(texte()),
    accesReserve: facultatif(entier()),
});

exports.updateLieux = z.object({
    libelleLieu: facultatif(texte(100)),
    adresseLieu: facultatif(texte()),
    detailsLieu: facultatif(texte()),
    accesReserve: facultatif(entier()),
    idLieu: id(),
});

exports.deleteLieux = z.object({
    idLieu: id(),
});

exports.addTypesVehicules = z.object({
    libelleType: facultatif(texte(100)),
});

exports.updateTypesVehicules = z.object({
    libelleType: facultatif(texte(100)),
    idVehiculesType: id(),
});

exports.deleteTypesVehicules = z.object({
    idVehiculesType: id(),
});

exports.addTypesDesinfections = z.object({
    libelleVehiculesDesinfectionsType: facultatif(texte(100)),
    affichageSynthese: facultatif(entier()),
});

exports.updateTypesDesinfections = z.object({
    libelleVehiculesDesinfectionsType: facultatif(texte(100)),
    affichageSynthese: facultatif(entier()),
    idVehiculesDesinfectionsType: id(),
});

exports.deleteTypesDesinfections = z.object({
    idVehiculesDesinfectionsType: id(),
});

exports.addTypesMaintenancesRegulieresVehicules = z.object({
    libelleHealthType: facultatif(texte()),
    affichageSynthese: facultatif(entier()),
});

exports.updateTypesMaintenancesRegulieresVehicules = z.object({
    libelleHealthType: facultatif(texte()),
    affichageSynthese: facultatif(entier()),
    idHealthType: id(),
});

exports.deleteTypesMaintenancesRegulieresVehicules = z.object({
    idHealthType: id(),
});

exports.addTypesMaintenancesPonctuellesVehicules = z.object({
    libelleTypeMaintenance: facultatif(texte(50)),
});

exports.updateTypesMaintenancesPonctuellesVehicules = z.object({
    libelleTypeMaintenance: facultatif(texte(50)),
    idTypeMaintenance: id(),
});

exports.deleteTypesMaintenancesPonctuellesVehicules = z.object({
    idTypeMaintenance: id(),
});

exports.addCarburants = z.object({
    libelleCarburant: facultatif(texte()),
});

exports.updateCarburants = z.object({
    libelleCarburant: facultatif(texte()),
    idCarburant: id(),
});

exports.deleteCarburants = z.object({
    idCarburant: id(),
});

exports.addPneumatiques = z.object({
    libellePneumatique: facultatif(texte(150)),
});

exports.updatePneumatiques = z.object({
    libellePneumatique: facultatif(texte(150)),
    idPneumatique: id(),
});

exports.deletePneumatiques = z.object({
    idPneumatique: id(),
});

exports.addEtatsLots = z.object({
    libelleLotsEtat: facultatif(texte(50)),
});

exports.updateEtatsLots = z.object({
    libelleLotsEtat: facultatif(texte(50)),
    idLotsEtat: id(),
});

exports.deleteEtatsLots = z.object({
    idLotsEtat: id(),
});

exports.addEtatsMateriels = z.object({
    libelleMaterielsEtat: facultatif(texte(50)),
});

exports.updateEtatsMateriels = z.object({
    libelleMaterielsEtat: facultatif(texte(50)),
    idMaterielsEtat: id(),
});

exports.deleteEtatsMateriels = z.object({
    idMaterielsEtat: id(),
});

exports.addEtatsVehicules = z.object({
    libelleVehiculesEtat: facultatif(texte(50)),
});

exports.updateEtatsVehicules = z.object({
    libelleVehiculesEtat: facultatif(texte(50)),
    idVehiculesEtat: id(),
});

exports.deleteEtatsVehicules = z.object({
    idVehiculesEtat: id(),
});

exports.addTypesDocuments = z.object({
    libelleTypeDocument: facultatif(texte(100)),
});

exports.updateTypesDocuments = z.object({
    libelleTypeDocument: facultatif(texte(100)),
    idTypeDocument: id(),
});

exports.deleteTypesDocuments = z.object({
    idTypeDocument: id(),
});

exports.addCatalogueMateriel = z.object({
    libelleMateriel: facultatif(texte()),
    idCategorie: facultatif(id()),
    taille: facultatif(texte(100)),
    sterilite: facultatif(entier()),
    conditionnementMultiple: facultatif(texte(100)),
    commentairesMateriel: facultatif(texte(500)),
    idFournisseur: facultatif(id()),
    peremptionAnticipationOpe: facultatif(entier()),
    peremptionAnticipationRes: facultatif(entier()),
    peremptionAnticipationVehicule: facultatif(entier()),
    peremptionAnticipationTenues: facultatif(entier()),
    peremptionAnticipationVHF: facultatif(entier()),
    disponibleBenevolesConso: facultatif(entier()),
    modules_ope: facultatif(entier()),
    modules_vehicules: facultatif(entier()),
    modules_tenues: facultatif(entier()),
    modules_vhf: facultatif(entier()),
});

exports.updateCatalogueMateriel = z.object({
    libelleMateriel: facultatif(texte()),
    idCategorie: facultatif(id()),
    taille: facultatif(texte(100)),
    sterilite: facultatif(entier()),
    conditionnementMultiple: facultatif(texte(100)),
    commentairesMateriel: facultatif(texte(500)),
    idFournisseur: facultatif(id()),
    peremptionAnticipationOpe: facultatif(entier()),
    peremptionAnticipationRes: facultatif(entier()),
    peremptionAnticipationVehicule: facultatif(entier()),
    peremptionAnticipationTenues: facultatif(entier()),
    peremptionAnticipationVHF: facultatif(entier()),
    idMaterielCatalogue: id(),
    disponibleBenevolesConso: facultatif(entier()),
});

exports.mergeCatalogueItems = z.object({
    idMaterielCatalogueKEEP: facultatif(id()),
    idMaterielCatalogueDELETE: id(),
});

exports.deleteCatalogueMateriel = z.object({
    idMaterielCatalogue: id(),
});

exports.addCodeBarres = z.object({
    codeBarre: facultatif(texte(100)),
    internalReference: facultatif(entier()),
    peremptionConsommable: facultatif(date()),
    commentairesCode: facultatif(texte()),
    idMaterielCatalogue: facultatif(id()),
});

exports.updateCodeBarres = z.object({
    codeBarre: facultatif(texte(100)),
    internalReference: facultatif(entier()),
    peremptionConsommable: facultatif(date()),
    commentairesCode: facultatif(texte()),
    idMaterielCatalogue: facultatif(id()),
    idCode: id(),
});

exports.codesBarreDelete = z.object({
    idCode: facultatif(id()),
});

exports.addVHFTypesAccessoires = z.object({
    libelleVhfAccessoireType: facultatif(texte()),
});

exports.updateVHFTypesAccessoires = z.object({
    libelleVhfAccessoireType: facultatif(texte()),
    idVhfAccessoireType: id(),
});

exports.deleteVHFTypesAccessoires = z.object({
    idVhfAccessoireType: id(),
});

exports.addEtatsVHF = z.object({
    libelleVhfEtat: facultatif(texte(100)),
});

exports.updateEtatsVHF = z.object({
    libelleVhfEtat: facultatif(texte(100)),
    idVhfEtat: id(),
});

exports.deleteEtatsVHF = z.object({
    idVhfEtat: id(),
});

exports.addTechnologiesVHF = z.object({
    libelleTechno: facultatif(texte(100)),
});

exports.updateTechnologiesVHF = z.object({
    libelleTechno: facultatif(texte(100)),
    idVhfTechno: id(),
});

exports.deleteTechnologiesVHF = z.object({
    idVhfTechno: id(),
});

exports.addVHFTypesEquipements = z.object({
    libelleType: facultatif(texte(100)),
});

exports.updateVHFTypesEquipements = z.object({
    libelleType: facultatif(texte(100)),
    idVhfType: id(),
});

exports.deleteVHFTypesEquipements = z.object({
    idVhfType: id(),
});
