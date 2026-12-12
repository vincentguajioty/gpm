// Routes : Véhicules : fiches, documents, relevés, maintenances, désinfections, alertes, stock
const express = require('express');
const loggerMiddleware = require('../helpers/loggerMiddleware');
const jwtFunctions = require('../jwt');
const rateLimiter = require('../helpers/rateLimiter');
const middlewaresFunctions = require('../helpers/middlewares');
const vehiculesCtrl = require('../controllers/vehicules');
const { validerCorps, validerQuery } = require('../helpers/validation');
const vehiculesSch = require('../schemas/vehicules');
const router = express.Router();

//Véhicules
router.get('/vehicules/getAllVehicules',  loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vehicules_lecture']),                                             vehiculesCtrl.getAllVehicules);
router.post('/vehicules/getOneVehicule',  loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vehicules_lecture']),                                             validerCorps(vehiculesSch.getOneVehicule), vehiculesCtrl.getOneVehicule);
router.post('/vehicules/addVehicule',     loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vehicules_ajout']),        loggerMiddleware.modificationLogger(), validerCorps(vehiculesSch.addVehicule), vehiculesCtrl.addVehicule);
router.post('/vehicules/updateVehicule',  loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vehicules_modification']), loggerMiddleware.modificationLogger(), validerCorps(vehiculesSch.updateVehicule), vehiculesCtrl.updateVehicule);
router.post('/vehicules/deleteVehicule',  loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vehicules_suppression']),  loggerMiddleware.suppressionLogger(),  validerCorps(vehiculesSch.deleteVehicule), vehiculesCtrl.deleteVehicule);
//Vehicules Attachements
router.post('/vehicules/uploadVehiculeAttached',     loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vehicules_modification',]), loggerMiddleware.modificationLogger(), validerQuery(vehiculesSch.uploadVehiculeAttachedQuery), vehiculesCtrl.uploadVehiculeAttachedMulter, vehiculesCtrl.uploadVehiculeAttached);
router.post('/vehicules/updateMetaDataVehicule',     loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vehicules_modification',]), loggerMiddleware.modificationLogger(), validerCorps(vehiculesSch.updateMetaDataVehicule), vehiculesCtrl.updateMetaDataVehicule);
router.post('/vehicules/dropVehiculeDocument',       loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vehicules_suppression',]) , loggerMiddleware.suppressionLogger(),  validerCorps(vehiculesSch.dropVehiculeDocument), vehiculesCtrl.dropVehiculeDocument);
//Releves Kilométriques
router.post('/vehicules/addReleveKM',     loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vehicules_modification']), loggerMiddleware.modificationLogger(), validerCorps(vehiculesSch.addReleveKM), vehiculesCtrl.addReleveKM);
router.post('/vehicules/updateReleveKM',  loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vehicules_modification']), loggerMiddleware.modificationLogger(), validerCorps(vehiculesSch.updateReleveKM), vehiculesCtrl.updateReleveKM);
router.post('/vehicules/deleteReleveKM',  loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vehicules_modification']), loggerMiddleware.suppressionLogger(),  validerCorps(vehiculesSch.deleteReleveKM), vehiculesCtrl.deleteReleveKM);
//Maintenances ponctuelles
router.post('/vehicules/addMaintenancePonctuelle',     loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vehicules_modification']), loggerMiddleware.modificationLogger(), validerCorps(vehiculesSch.addMaintenancePonctuelle), vehiculesCtrl.addMaintenancePonctuelle);
router.post('/vehicules/updateMaintenancePonctuelle',  loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vehicules_modification']), loggerMiddleware.modificationLogger(), validerCorps(vehiculesSch.updateMaintenancePonctuelle), vehiculesCtrl.updateMaintenancePonctuelle);
router.post('/vehicules/deleteMaintenancePonctuelle',  loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vehicules_modification']), loggerMiddleware.suppressionLogger(),  validerCorps(vehiculesSch.deleteMaintenancePonctuelle), vehiculesCtrl.deleteMaintenancePonctuelle);
//Maintenances régulières
router.get('/vehicules/getMaintenancesRegulieresDashoard',   loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vehiculeHealth_lecture']),                                             vehiculesCtrl.getMaintenancesRegulieresDashoard);
router.post('/vehicules/addMaintenanceReguliere',            loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vehiculeHealth_ajout']),        loggerMiddleware.modificationLogger(), validerCorps(vehiculesSch.addMaintenanceReguliere), vehiculesCtrl.addMaintenanceReguliere);
router.post('/vehicules/updateMaintenanceReguliere',         loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vehiculeHealth_modification']), loggerMiddleware.modificationLogger(), validerCorps(vehiculesSch.updateMaintenanceReguliere), vehiculesCtrl.updateMaintenanceReguliere);
router.post('/vehicules/deleteMaintenanceReguliere',         loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vehiculeHealth_modification']), loggerMiddleware.suppressionLogger(),  validerCorps(vehiculesSch.deleteMaintenanceReguliere), vehiculesCtrl.deleteMaintenanceReguliere);
router.post('/vehicules/updateMaintenanceReguliereAlertes',  loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vehiculeHealth_suppression']),  loggerMiddleware.modificationLogger(), validerCorps(vehiculesSch.updateMaintenanceReguliereAlertes), vehiculesCtrl.updateMaintenanceReguliereAlertes);
//Désinfections
router.get('/vehicules/getDesinfectionsDashoard',    loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['desinfections_lecture']),                                             vehiculesCtrl.getDesinfectionsDashoard);
router.post('/vehicules/addDesinfection',            loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['desinfections_ajout']),        loggerMiddleware.modificationLogger(), validerCorps(vehiculesSch.addDesinfection), vehiculesCtrl.addDesinfection);
router.post('/vehicules/updateDesinfection',         loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['desinfections_modification']), loggerMiddleware.modificationLogger(), validerCorps(vehiculesSch.updateDesinfection), vehiculesCtrl.updateDesinfection);
router.post('/vehicules/deleteDesinfection',         loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['desinfections_modification']), loggerMiddleware.suppressionLogger(),  validerCorps(vehiculesSch.deleteDesinfection), vehiculesCtrl.deleteDesinfection);
router.post('/vehicules/updateDesinfectionAlertes',  loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['desinfections_suppression']),  loggerMiddleware.modificationLogger(), validerCorps(vehiculesSch.updateDesinfectionAlertes), vehiculesCtrl.updateDesinfectionAlertes);
router.get('/vehicules/exporterCarnetDesinfection',  loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['desinfections_lecture']),                                             vehiculesCtrl.exporterCarnetDesinfection);
//Détails carte grise
router.post('/vehicules/addCGdetails',             loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vehicules_modification']),        loggerMiddleware.modificationLogger(), validerCorps(vehiculesSch.addCGdetails), vehiculesCtrl.addCGdetails);
router.post('/vehicules/updateCGdetails',          loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vehicules_modification']),        loggerMiddleware.modificationLogger(), validerCorps(vehiculesSch.updateCGdetails), vehiculesCtrl.updateCGdetails);
router.post('/vehicules/vehiculesDetailCGDelete',  loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vehicules_modification']),        loggerMiddleware.modificationLogger(), validerCorps(vehiculesSch.vehiculesDetailCGDelete), vehiculesCtrl.vehiculesDetailCGDelete);
//Alertes bénévoles
router.post('/vehicules/getVehiculesAlertes', loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['alertesBenevolesVehicules_lecture']),                                                                                              validerCorps(vehiculesSch.getVehiculesAlertes), vehiculesCtrl.getVehiculesAlertes);
router.post('/vehicules/autoAffect',          loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['alertesBenevolesVehicules_affectation']),                                                 loggerMiddleware.modificationLogger(),   validerCorps(vehiculesSch.autoAffect), vehiculesCtrl.autoAffect);
router.post('/vehicules/affectationTier',     loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['alertesBenevolesVehicules_affectationTier']),                                             loggerMiddleware.modificationLogger(),   validerCorps(vehiculesSch.affectationTier), vehiculesCtrl.affectationTier);
router.post('/vehicules/udpateStatut',        loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['connexion_connexion']),                       middlewaresFunctions.alerteVehiculeOwned(), loggerMiddleware.modificationLogger(),   validerCorps(vehiculesSch.udpateStatut), vehiculesCtrl.udpateStatut);
//Alertes bénévoles - PUBLIC
router.post('/vehicules/createAlerte',     rateLimiter.limiterPublic(), middlewaresFunctions.checkFunctionnalityBenevolesEnabled(), loggerMiddleware.httpLogger(),       validerCorps(vehiculesSch.createAlerte), vehiculesCtrl.createAlerte);
//Stocks de consommables
router.get('/vehicules/getAllVehiculesStock',   loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vehicules_lecture']),                                             vehiculesCtrl.getAllVehiculesStock);
router.post('/vehicules/getOneVehiculesStock',  loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vehicules_lecture']),                                             validerCorps(vehiculesSch.getOneVehiculesStock), vehiculesCtrl.getOneVehiculesStock);
router.post('/vehicules/addVehiculesStock',     loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vehicules_ajout']),        loggerMiddleware.modificationLogger(), validerCorps(vehiculesSch.addVehiculesStock), vehiculesCtrl.addVehiculesStock);
router.post('/vehicules/updateVehiculesStock',  loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vehicules_modification']), loggerMiddleware.modificationLogger(), validerCorps(vehiculesSch.updateVehiculesStock), vehiculesCtrl.updateVehiculesStock);
router.post('/vehicules/deleteVehiculeStock',   loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['vehicules_suppression']),  loggerMiddleware.suppressionLogger(),  validerCorps(vehiculesSch.deleteVehiculeStock), vehiculesCtrl.deleteVehiculeStock);

module.exports = router;
