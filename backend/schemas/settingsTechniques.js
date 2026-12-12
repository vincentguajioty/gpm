// Schémas des entrées des routes de controllers/settingsTechniques.js (types et application : helpers/validation.js)
const { z, id, entier, nombre, texte, facultatif } = require('../helpers/validation');

exports.saveGlobalConfig = z.object({
    urlsite: facultatif(texte(50)),
    mailserver: facultatif(texte(50)),
    mailcopy: facultatif(entier()),
    maintenance: facultatif(entier()),
    resetPassword: facultatif(entier()),
});

exports.saveCnilConfig = z.object({
    mailcnil: facultatif(texte(50)),
    cnilDisclaimer: facultatif(texte()),
});

exports.saveAlertesConfig = z.object({
    alertes_benevoles_lots: facultatif(entier()),
    alertes_benevoles_vehicules: facultatif(entier()),
    alertes_benevoles_vhf: facultatif(entier()),
    tenues_benevoles_suivi: facultatif(entier()),
    consommation_benevoles: facultatif(entier()),
    consommation_benevoles_auto: facultatif(entier()),
});

exports.saveNotifsCommandesConfig = z.object({
    notifications_commandes_demandeur_validation: facultatif(entier()),
    notifications_commandes_demandeur_validationOK: facultatif(entier()),
    notifications_commandes_demandeur_validationNOK: facultatif(entier()),
    notifications_commandes_demandeur_passee: facultatif(entier()),
    notifications_commandes_demandeur_livraisonOK: facultatif(entier()),
    notifications_commandes_demandeur_livraisonNOK: facultatif(entier()),
    notifications_commandes_demandeur_savOK: facultatif(entier()),
    notifications_commandes_demandeur_cloture: facultatif(entier()),
    notifications_commandes_demandeur_abandon: facultatif(entier()),
    notifications_commandes_valideur_validation: facultatif(entier()),
    notifications_commandes_valideur_validationOK: facultatif(entier()),
    notifications_commandes_valideur_validationNOK: facultatif(entier()),
    notifications_commandes_valideur_passee: facultatif(entier()),
    notifications_commandes_valideur_centreCout: facultatif(entier()),
    notifications_commandes_valideur_livraisonOK: facultatif(entier()),
    notifications_commandes_valideur_livraisonNOK: facultatif(entier()),
    notifications_commandes_valideur_savOK: facultatif(entier()),
    notifications_commandes_valideur_cloture: facultatif(entier()),
    notifications_commandes_valideur_abandon: facultatif(entier()),
    notifications_commandes_affectee_validation: facultatif(entier()),
    notifications_commandes_affectee_validationOK: facultatif(entier()),
    notifications_commandes_affectee_validationNOK: facultatif(entier()),
    notifications_commandes_affectee_passee: facultatif(entier()),
    notifications_commandes_affectee_livraisonOK: facultatif(entier()),
    notifications_commandes_affectee_livraisonNOK: facultatif(entier()),
    notifications_commandes_affectee_savOK: facultatif(entier()),
    notifications_commandes_affectee_cloture: facultatif(entier()),
    notifications_commandes_affectee_abandon: facultatif(entier()),
    notifications_commandes_observateur_validation: facultatif(entier()),
    notifications_commandes_observateur_validationOK: facultatif(entier()),
    notifications_commandes_observateur_validationNOK: facultatif(entier()),
    notifications_commandes_observateur_passee: facultatif(entier()),
    notifications_commandes_observateur_livraisonOK: facultatif(entier()),
    notifications_commandes_observateur_livraisonNOK: facultatif(entier()),
    notifications_commandes_observateur_savOK: facultatif(entier()),
    notifications_commandes_observateur_cloture: facultatif(entier()),
    notifications_commandes_observateur_abandon: facultatif(entier()),
});

exports.addOneCmdContrainte = z.object({
    libelleContrainte: facultatif(texte()),
    idEtatInitial: facultatif(id()),
    idEtatFinal: facultatif(id()),
    fournisseurObligatoire: facultatif(entier()),
    minDemandeurs: facultatif(entier()),
    minAffectees: facultatif(entier()),
    minObservateurs: facultatif(entier()),
    minValideurs: facultatif(entier()),
    centreCoutsObligatoire: facultatif(entier()),
    lieuLivraisonObligatoire: facultatif(entier()),
    minQttMateriel: facultatif(entier()),
    minMontant: facultatif(nombre()),
    maxMontant: facultatif(nombre()),
    remarquesGeneralesObligatoires: facultatif(entier()),
    idTypeDocumentObligatoire: facultatif(id()),
    nbTypeDocumentObligatoire: facultatif(entier()),
    remarquesValidationObligatoire: facultatif(entier()),
    referenceCommandeFournisseurObligatoire: facultatif(entier()),
    datePassageCommandeObligatoire: facultatif(entier()),
    datePrevueLivraisonObligatoire: facultatif(entier()),
    dateLivraisonEffectiveObligatoire: facultatif(entier()),
    remarquesLivraisonsObligatoire: facultatif(entier()),
    integrationStockObligatoire: facultatif(entier()),
});

exports.dropOneCmdContrainte = z.object({
    idContrainte: id(),
});
