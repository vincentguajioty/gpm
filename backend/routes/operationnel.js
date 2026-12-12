// Routes : Opérationnel : lots, inventaires, sacs, emplacements, matériels, alertes et consommations des bénévoles
const express = require('express');
const loggerMiddleware = require('../helpers/loggerMiddleware');
const jwtFunctions = require('../jwt');
const rateLimiter = require('../helpers/rateLimiter');
const middlewaresFunctions = require('../helpers/middlewares');
const lotsCtrl = require('../controllers/lots');
const sacsCtrl = require('../controllers/sacs');
const materielsCtrl = require('../controllers/materiels');
const lotsConsommationsCtrl = require('../controllers/lotsConsommation');
const { validerCorps } = require('../helpers/validation');
const lotsSch = require('../schemas/lots');
const sacsSch = require('../schemas/sacs');
const materielsSch = require('../schemas/materiels');
const lotsConsommationsSch = require('../schemas/lotsConsommation');
const router = express.Router();

//OPERATIONNEL - Lots
router.get('/lots/getLots',                loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['lots_lecture']),                                             lotsCtrl.getLots);
router.post('/lots/getOneLot',             loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['lots_lecture']),                                             validerCorps(lotsSch.getOneLot), lotsCtrl.getOneLot);
router.post('/lots/addLot',                loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['lots_ajout']),        loggerMiddleware.modificationLogger(), validerCorps(lotsSch.addLot), lotsCtrl.addLot);
router.post('/lots/duplicateLot',          loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['lots_ajout']),        loggerMiddleware.modificationLogger(), validerCorps(lotsSch.duplicateLot), lotsCtrl.duplicateLot);
router.post('/lots/importRef',             loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['lots_modification']), loggerMiddleware.modificationLogger(), validerCorps(lotsSch.importRef), lotsCtrl.importRef);
router.post('/lots/updateLot',             loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['lots_modification']), loggerMiddleware.modificationLogger(), validerCorps(lotsSch.updateLot), lotsCtrl.updateLot);
router.post('/lots/lotsDelete',            loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['lots_suppression']),  loggerMiddleware.suppressionLogger(),  validerCorps(lotsSch.lotsDelete), lotsCtrl.lotsDelete);
//OPERATIONNEL - Export
router.get('/lots/exporterLotsEtendus',    loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['lots_lecture', 'sac_lecture', 'materiel_lecture']), lotsCtrl.exporterLotsEtendus);
//OPERATIONNEL - Lots - Inventaires
router.post('/lots/getOneInventaireForDisplay',      loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['lots_lecture']),                                             validerCorps(lotsSch.getOneInventaireForDisplay), lotsCtrl.getOneInventaireForDisplay);
router.post('/lots/startInventaire',                 loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['lots_modification']), loggerMiddleware.modificationLogger(), validerCorps(lotsSch.startInventaire), lotsCtrl.startInventaire);
router.post('/lots/getArborescenceSacs',             loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['lots_lecture']),                                             validerCorps(lotsSch.getArborescenceSacs), lotsCtrl.getArborescenceSacs);
router.post('/lots/getAllElementsInventaireEnCours', loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['lots_lecture']),                                             validerCorps(lotsSch.getAllElementsInventaireEnCours), lotsCtrl.getAllElementsInventaireEnCours);
router.post('/lots/lotsInventaireCancel',            loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['lots_modification']),  loggerMiddleware.suppressionLogger(), validerCorps(lotsSch.lotsInventaireCancel), lotsCtrl.lotsInventaireCancel);
router.post('/lots/lotsInventaireDelete',            loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['lots_suppression']),  loggerMiddleware.suppressionLogger(),  validerCorps(lotsSch.lotsInventaireDelete), lotsCtrl.lotsInventaireDelete);
//OPERATIONNEL - Sacs
router.post('/sacs/getSacs',               loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['sac_lecture']),                                             validerCorps(sacsSch.getSacs), sacsCtrl.getSacs);
router.post('/sacs/getOneSac',             loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['sac_lecture']),                                             validerCorps(sacsSch.getOneSac), sacsCtrl.getOneSac);
router.post('/sacs/addSacs',               loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['sac_ajout']),        loggerMiddleware.modificationLogger(), validerCorps(sacsSch.addSacs), sacsCtrl.addSacs);
router.post('/sacs/updateSacs',            loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['sac_modification']), loggerMiddleware.modificationLogger(), validerCorps(sacsSch.updateSacs), sacsCtrl.updateSacs);
router.post('/sacs/sacDelete',             loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['sac_suppression']),  loggerMiddleware.suppressionLogger(),  validerCorps(sacsSch.sacDelete), sacsCtrl.sacDelete);
//OPERATIONNEL - Emplacements
router.post('/sacs/getEmplacementsOneSac', loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['sac_lecture']),                                             validerCorps(sacsSch.getEmplacementsOneSac), sacsCtrl.getEmplacementsOneSac);
router.post('/sacs/addEmplacement',        loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['sac_ajout']),        loggerMiddleware.modificationLogger(), validerCorps(sacsSch.addEmplacement), sacsCtrl.addEmplacement);
router.post('/sacs/updateEmplacement',     loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['sac_modification']), loggerMiddleware.modificationLogger(), validerCorps(sacsSch.updateEmplacement), sacsCtrl.updateEmplacement);
router.post('/sacs/emplacementDelete',     loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['sac_suppression']),  loggerMiddleware.suppressionLogger(),  validerCorps(sacsSch.emplacementDelete), sacsCtrl.emplacementDelete);
//OPERATIONNEL - Matériels
router.post('/materiels/getMateriels',     loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['materiel_lecture']),                                             validerCorps(materielsSch.getMateriels), materielsCtrl.getMateriels);
router.post('/materiels/getOneMateriel',   loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['materiel_lecture']),                                             validerCorps(materielsSch.getOneMateriel), materielsCtrl.getOneMateriel);
router.post('/materiels/addMateriels',     loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['materiel_ajout']),        loggerMiddleware.modificationLogger(), validerCorps(materielsSch.addMateriels), materielsCtrl.addMateriels);
router.post('/materiels/updateMateriels',  loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['materiel_modification']), loggerMiddleware.modificationLogger(), validerCorps(materielsSch.updateMateriels), materielsCtrl.updateMateriels);
router.post('/materiels/materielsDelete',  loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['materiel_suppression']),  loggerMiddleware.suppressionLogger(),  validerCorps(materielsSch.materielsDelete), materielsCtrl.materielsDelete);
//OPERATIONNEL - Alertes bénévoles
router.post('/lots/getLotsAlertes',      loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['alertesBenevolesLots_lecture']),                                                                                              validerCorps(lotsSch.getLotsAlertes), lotsCtrl.getLotsAlertes);
router.post('/lots/autoAffect',          loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['alertesBenevolesLots_affectation']),                                                 loggerMiddleware.modificationLogger(),   validerCorps(lotsSch.autoAffect), lotsCtrl.autoAffect);
router.post('/lots/affectationTier',     loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['alertesBenevolesLots_affectationTier']),                                             loggerMiddleware.modificationLogger(),   validerCorps(lotsSch.affectationTier), lotsCtrl.affectationTier);
router.post('/lots/udpateStatut',        loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['connexion_connexion']),                       middlewaresFunctions.alerteLotOwned(), loggerMiddleware.modificationLogger(),   validerCorps(lotsSch.udpateStatut), lotsCtrl.udpateStatut);
//OPERATIONNEL - Alertes bénévoles - PUBLIC
router.post('/lots/createAlerte',     rateLimiter.limiterPublic(), middlewaresFunctions.checkFunctionnalityBenevolesEnabled(), loggerMiddleware.httpLogger(),       validerCorps(lotsSch.createAlerte), lotsCtrl.createAlerte);
//OPERTAIONNEL - Consommation - PUBLIC
router.post('/consommations/getOneConso',     middlewaresFunctions.checkFunctionnalityBenevolesEnabled(), loggerMiddleware.httpLogger(),       validerCorps(lotsConsommationsSch.getOneConso), lotsConsommationsCtrl.getOneConso);
router.post('/consommations/createConso',     rateLimiter.limiterPublic(), middlewaresFunctions.checkFunctionnalityBenevolesEnabled(), loggerMiddleware.httpLogger(),       validerCorps(lotsConsommationsSch.createConso), lotsConsommationsCtrl.createConso);
//OPERTAIONNEL - Consommation - AUTHENTICATED
router.get('/consommations/getAllConso',                   middlewaresFunctions.checkFunctionnalityBenevolesEnabled(), loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['consommationLots_lecture']),      lotsConsommationsCtrl.getAllConso);
router.post('/consommations/decompterActionDefaut',        middlewaresFunctions.checkFunctionnalityBenevolesEnabled(), loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['consommationLots_affectation']),  validerCorps(lotsConsommationsSch.decompterActionDefaut), lotsConsommationsCtrl.decompterActionDefaut);
router.post('/consommations/annulerTouteAction',           middlewaresFunctions.checkFunctionnalityBenevolesEnabled(), loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['consommationLots_affectation']),  validerCorps(lotsConsommationsSch.annulerTouteAction), lotsConsommationsCtrl.annulerTouteAction);
router.post('/consommations/decompterToutesActionsDefaut', middlewaresFunctions.checkFunctionnalityBenevolesEnabled(), loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['consommationLots_affectation']),  validerCorps(lotsConsommationsSch.decompterToutesActionsDefaut), lotsConsommationsCtrl.decompterToutesActionsDefaut);
router.post('/consommations/lotsConsommationsDelete',      middlewaresFunctions.checkFunctionnalityBenevolesEnabled(), loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['consommationLots_supression']),   validerCorps(lotsConsommationsSch.lotsConsommationsDelete), lotsConsommationsCtrl.lotsConsommationsDelete);

module.exports = router;
