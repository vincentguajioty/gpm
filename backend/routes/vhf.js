// Routes : Transmissions VHF : canaux, plans, équipements, accessoires, stock, alertes
const express = require('express');
const loggerMiddleware = require('../helpers/loggerMiddleware');
const jwtFunctions = require('../jwt');
const rateLimiter = require('../helpers/rateLimiter');
const middlewaresFunctions = require('../helpers/middlewares');
const vhfCtrl = require('../controllers/vhf');
const { validerCorps, validerQuery } = require('../helpers/validation');
const vhfSch = require('../schemas/vhf');
const router = express.Router();

//VHF Canaux
router.get('/vhf/getFrequences',     loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_canal_lecture']),                                             vhfCtrl.getFrequences);
router.post('/vhf/addCanal',         loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_canal_ajout']),        loggerMiddleware.modificationLogger(), validerCorps(vhfSch.addCanal), vhfCtrl.addCanal);
router.post('/vhf/updateCanal',      loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_canal_modification']), loggerMiddleware.modificationLogger(), validerCorps(vhfSch.updateCanal), vhfCtrl.updateCanal);
router.post('/vhf/deleteCanal',      loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_canal_suppression']),  loggerMiddleware.suppressionLogger(),  validerCorps(vhfSch.deleteCanal), vhfCtrl.deleteCanal);
//VHF Canaux Attachements
router.post('/vhf/getAllDocumentsOneCanal', loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_canal_lecture',]),                                             validerCorps(vhfSch.getAllDocumentsOneCanal), vhfCtrl.getAllDocumentsOneCanal);
router.post('/vhf/uploadCanalAttached',     loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_canal_modification',]), loggerMiddleware.modificationLogger(), validerQuery(vhfSch.uploadCanalAttachedQuery), vhfCtrl.uploadCanalAttachedMulter, vhfCtrl.uploadCanalAttached);
router.post('/vhf/updateMetaDataCanal',     loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_canal_modification',]), loggerMiddleware.modificationLogger(), validerCorps(vhfSch.updateMetaDataCanal), vhfCtrl.updateMetaDataCanal);
router.post('/vhf/dropCanalDocument',       loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_canal_suppression',]) , loggerMiddleware.suppressionLogger(),  validerCorps(vhfSch.dropCanalDocument), vhfCtrl.dropCanalDocument);
//VHF Plans
router.get('/vhf/getPlans',         loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_plan_lecture']),                                             vhfCtrl.getPlans);
router.post('/vhf/addPlan',         loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_plan_ajout']),        loggerMiddleware.modificationLogger(), validerCorps(vhfSch.addPlan), vhfCtrl.addPlan);
router.post('/vhf/updatePlan',      loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_plan_modification']), loggerMiddleware.modificationLogger(), validerCorps(vhfSch.updatePlan), vhfCtrl.updatePlan);
router.post('/vhf/deletePlan',      loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_plan_suppression']),  loggerMiddleware.suppressionLogger(),  validerCorps(vhfSch.deletePlan), vhfCtrl.deletePlan);
//VHF Plans Attachements
router.post('/vhf/getAllDocumentsOnePlan', loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_plan_lecture',]),                                              validerCorps(vhfSch.getAllDocumentsOnePlan), vhfCtrl.getAllDocumentsOnePlan);
router.post('/vhf/uploadPlanAttached',      loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_plan_modification',]), loggerMiddleware.modificationLogger(), validerQuery(vhfSch.uploadPlanAttachedQuery), vhfCtrl.uploadPlanAttachedMulter, vhfCtrl.uploadPlanAttached);
router.post('/vhf/updateMetaDataPlan',      loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_plan_modification',]), loggerMiddleware.modificationLogger(), validerCorps(vhfSch.updateMetaDataPlan), vhfCtrl.updateMetaDataPlan);
router.post('/vhf/dropPlanDocument',        loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_plan_suppression',]) , loggerMiddleware.suppressionLogger(),  validerCorps(vhfSch.dropPlanDocument), vhfCtrl.dropPlanDocument);
//VHF Plans canaux affecation
router.post('/vhf/getCanauxOnePlan',         loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_plan_lecture']),                                             validerCorps(vhfSch.getCanauxOnePlan), vhfCtrl.getCanauxOnePlan);
router.post('/vhf/updateCanauxOnePlan',      loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_plan_modification']), loggerMiddleware.modificationLogger(), validerCorps(vhfSch.updateCanauxOnePlan), vhfCtrl.updateCanauxOnePlan);
//VHF Equipements
router.get('/vhf/getEquipementsVhf',         loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_equipement_lecture']),                                              vhfCtrl.getEquipementsVhf);
router.post('/vhf/getOneEquipement',         loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_equipement_lecture']),                                              validerCorps(vhfSch.getOneEquipement), vhfCtrl.getOneEquipement);
router.post('/vhf/addEquipement',            loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_equipement_ajout']),         loggerMiddleware.modificationLogger(), validerCorps(vhfSch.addEquipement), vhfCtrl.addEquipement);
router.post('/vhf/updateEquipement',         loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_equipement_modification']),  loggerMiddleware.modificationLogger(), validerCorps(vhfSch.updateEquipement), vhfCtrl.updateEquipement);
router.post('/vhf/deleteEquipement',         loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_equipement_suppression',]) , loggerMiddleware.suppressionLogger(),  validerCorps(vhfSch.deleteEquipement), vhfCtrl.deleteEquipement);
//VHF Equipements Accessoires
router.post('/vhf/addAccessoire',                   loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_equipement_ajout']),         loggerMiddleware.modificationLogger(), validerCorps(vhfSch.addAccessoire), vhfCtrl.addAccessoire);
router.post('/vhf/updateAccessoire',                loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_equipement_modification']),  loggerMiddleware.modificationLogger(), validerCorps(vhfSch.updateAccessoire), vhfCtrl.updateAccessoire);
router.post('/vhf/vhfEquipementsAccessoiresDelete', loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_equipement_suppression',]) , loggerMiddleware.suppressionLogger(),  validerCorps(vhfSch.vhfEquipementsAccessoiresDelete), vhfCtrl.vhfEquipementsAccessoiresDelete);
//VHF Equipements Attachements
router.post('/vhf/uploadEquipementsAttached',     loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_equipement_modification',]), loggerMiddleware.modificationLogger(), validerQuery(vhfSch.uploadEquipementsAttachedQuery), vhfCtrl.uploadEquipementsAttachedMulter, vhfCtrl.uploadEquipementsAttached);
router.post('/vhf/updateMetaDataEquipements',     loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_equipement_modification',]), loggerMiddleware.modificationLogger(), validerCorps(vhfSch.updateMetaDataEquipements), vhfCtrl.updateMetaDataEquipements);
router.post('/vhf/dropEquipementsDocument',       loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_equipement_suppression',]) , loggerMiddleware.suppressionLogger(),  validerCorps(vhfSch.dropEquipementsDocument), vhfCtrl.dropEquipementsDocument);
//VHF Stocks de consommables
router.get('/vhf/getAllVhfStock',          loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_equipement_lecture']),                                              vhfCtrl.getAllVhfStock);
router.post('/vhf/getOneVhfStock',         loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_equipement_lecture']),                                              validerCorps(vhfSch.getOneVhfStock), vhfCtrl.getOneVhfStock);
router.post('/vhf/addVhfStock',            loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_equipement_ajout']),         loggerMiddleware.modificationLogger(), validerCorps(vhfSch.addVhfStock), vhfCtrl.addVhfStock);
router.post('/vhf/updateVhfStock',         loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_equipement_modification']),  loggerMiddleware.modificationLogger(), validerCorps(vhfSch.updateVhfStock), vhfCtrl.updateVhfStock);
router.post('/vhf/deleteVhfStock',         loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vhf_equipement_suppression',]) , loggerMiddleware.suppressionLogger(),  validerCorps(vhfSch.deleteVhfStock), vhfCtrl.deleteVhfStock);
//VHF - Alertes bénévoles - PUBLIC
router.post('/vhf/createAlerte',     rateLimiter.limiterPublic(), middlewaresFunctions.checkFunctionnalityBenevolesEnabled(), loggerMiddleware.httpLogger(),       validerCorps(vhfSch.createAlerte), vhfCtrl.createAlerte);
//VHF - Alertes bénévoles
router.post('/vhf/getVHFAlertes',       loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['alertesBenevolesVHF_lecture']),                                                                                              validerCorps(vhfSch.getVHFAlertes), vhfCtrl.getVHFAlertes);
router.post('/vhf/autoAffect',          loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['alertesBenevolesVHF_affectation']),                                                 loggerMiddleware.modificationLogger(),   validerCorps(vhfSch.autoAffect), vhfCtrl.autoAffect);
router.post('/vhf/affectationTier',     loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['alertesBenevolesVHF_affectationTier']),                                             loggerMiddleware.modificationLogger(),   validerCorps(vhfSch.affectationTier), vhfCtrl.affectationTier);
router.post('/vhf/udpateStatut',        loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['connexion_connexion']),                      middlewaresFunctions.alerteVHFOwned(), loggerMiddleware.modificationLogger(),   validerCorps(vhfSch.udpateStatut), vhfCtrl.udpateStatut);

module.exports = router;
