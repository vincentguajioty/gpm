// Schémas des entrées des routes de controllers/vhf.js (types et application : helpers/validation.js)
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

exports.addCanal = z.object({
    rxFreq: facultatif(nombre()),
    txFreq: facultatif(nombre()),
    rxCtcss: facultatif(nombre()),
    txCtcss: facultatif(nombre()),
    niveauCtcss: facultatif(nombre()),
    txPower: facultatif(nombre()),
    chName: facultatif(texte(50)),
    appelSelectifCode: facultatif(texte(10)),
    appelSelectifPorteuse: facultatif(nombre()),
    let: facultatif(entier()),
    notone: facultatif(entier()),
    idVhfTechno: facultatif(id()),
    remarquesCanal: facultatif(texte(500)),
});

exports.updateCanal = z.object({
    rxFreq: facultatif(nombre()),
    txFreq: facultatif(nombre()),
    rxCtcss: facultatif(nombre()),
    txCtcss: facultatif(nombre()),
    niveauCtcss: facultatif(nombre()),
    txPower: facultatif(nombre()),
    chName: facultatif(texte(50)),
    appelSelectifCode: facultatif(texte(10)),
    appelSelectifPorteuse: facultatif(nombre()),
    let: facultatif(entier()),
    notone: facultatif(entier()),
    idVhfTechno: facultatif(id()),
    remarquesCanal: facultatif(texte(500)),
    idVhfCanal: id(),
});

exports.deleteCanal = z.object({
    idVhfCanal: id(),
});

exports.getAllDocumentsOneCanal = z.object({
    idVhfCanal: facultatif(id()),
});

exports.uploadCanalAttachedQuery = z.object({
    idVhfCanal: id(),
});

exports.updateMetaDataCanal = z.object({
    idDocCanalVHF: id(),
    nomDocCanalVHF: facultatif(texte(100)),
    dateDocCanalVHF: facultatif(date()),
    idTypeDocument: facultatif(id()),
});

exports.dropCanalDocument = z.object({
    idDocCanalVHF: id(),
});

exports.addPlan = z.object({
    libellePlan: facultatif(texte(100)),
    remarquesPlan: facultatif(texte(500)),
});

exports.updatePlan = z.object({
    libellePlan: facultatif(texte(100)),
    remarquesPlan: facultatif(texte(500)),
    idVhfPlan: id(),
});

exports.deletePlan = z.object({
    idVhfPlan: id(),
});

exports.getAllDocumentsOnePlan = z.object({
    idVhfPlan: facultatif(id()),
});

exports.uploadPlanAttachedQuery = z.object({
    idVhfPlan: id(),
});

exports.updateMetaDataPlan = z.object({
    idDocPlanVHF: id(),
    nomDocPlanVHF: facultatif(texte(100)),
    dateDocPlanVHF: facultatif(date()),
    idTypeDocument: facultatif(id()),
});

exports.dropPlanDocument = z.object({
    idDocPlanVHF: id(),
});

exports.getCanauxOnePlan = z.object({
    idVhfPlan: facultatif(id()),
});

exports.updateCanauxOnePlan = z.object({
    idVhfPlan: id(),
    canaux: facultatif(
        liste(
            objet({
                idVhfCanal: facultatif(id()),
                numeroCanal: facultatif(entier()),
            }),
        ),
    ),
});

exports.getOneEquipement = z.object({
    idVhfEquipement: id(),
});

exports.addEquipement = z.object({
    vhfIndicatif: facultatif(texte(100)),
});

exports.updateEquipement = z.object({
    vhfMarqueModele: facultatif(texte(100)),
    vhfSN: facultatif(texte(100)),
    vhfIndicatif: facultatif(texte(100)),
    idVhfEtat: facultatif(id()),
    idVhfType: facultatif(id()),
    idVhfTechno: facultatif(id()),
    idVhfPlan: facultatif(id()),
    dateDerniereProg: facultatif(date()),
    idResponsable: facultatif(id()),
    dispoBenevoles: facultatif(entier()),
    remarquesVhfEquipement: facultatif(texte(500)),
    idVhfEquipement: id(),
});

exports.deleteEquipement = z.object({
    idVhfEquipement: id(),
});

exports.addAccessoire = z.object({
    libelleVhfAccessoire: facultatif(texte()),
    marqueModeleVhfAccessoire: facultatif(texte()),
    idVhfAccessoireType: facultatif(id()),
    SnVhfAccessoire: facultatif(texte(100)),
    dateAchat: facultatif(date()),
    dateMiseService: facultatif(date()),
    dureeVieEstimeeJours: facultatif(entier()),
    remarquesVhfAccessoire: facultatif(texte()),
    idVhfEquipement: facultatif(id()),
});

exports.updateAccessoire = z.object({
    libelleVhfAccessoire: facultatif(texte()),
    marqueModeleVhfAccessoire: facultatif(texte()),
    idVhfAccessoireType: facultatif(id()),
    SnVhfAccessoire: facultatif(texte(100)),
    dateAchat: facultatif(date()),
    dateMiseService: facultatif(date()),
    dureeVieEstimeeJours: facultatif(entier()),
    remarquesVhfAccessoire: facultatif(texte()),
    idVhfAccessoire: id(),
});

exports.vhfEquipementsAccessoiresDelete = z.object({
    idVhfAccessoire: facultatif(id()),
});

exports.uploadEquipementsAttachedQuery = z.object({
    idVhfEquipement: id(),
});

exports.updateMetaDataEquipements = z.object({
    idDocVHF: id(),
    nomDocVHF: facultatif(texte(100)),
    dateDocVHF: facultatif(date()),
    idTypeDocument: facultatif(id()),
});

exports.dropEquipementsDocument = z.object({
    idDocVHF: id(),
});

exports.getOneVhfStock = z.object({
    idVhfStock: id(),
});

exports.addVhfStock = z.object({
    idMaterielCatalogue: facultatif(id()),
    idFournisseur: facultatif(id()),
    quantiteVhfStock: facultatif(entier()),
    quantiteAlerteVhfStock: facultatif(entier()),
    peremptionVhfStock: facultatif(date()),
    peremptionAnticipationVhfStock: facultatif(entier()),
    commentairesVhfStock: facultatif(texte()),
});

exports.updateVhfStock = z.object({
    idMaterielCatalogue: facultatif(id()),
    idFournisseur: facultatif(id()),
    quantiteVhfStock: facultatif(entier()),
    quantiteAlerteVhfStock: facultatif(entier()),
    peremptionVhfStock: facultatif(date()),
    peremptionAnticipationVhfStock: facultatif(entier()),
    commentairesVhfStock: facultatif(texte()),
    idVhfStock: id(),
});

exports.deleteVhfStock = z.object({
    idVhfStock: id(),
});

exports.createAlerte = z.object({
    nomDeclarant: facultatif(texte()),
    mailDeclarant: facultatif(texte()),
    idVhfEquipement: facultatif(id()),
    messageAlerteVHF: facultatif(texte()),
});

exports.getVHFAlertes = z.object({
    idVhfEquipement: facultatif(id()),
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
    idVHFAlertesEtat: facultatif(id()),
});
