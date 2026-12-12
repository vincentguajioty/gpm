// Routes : Tenues : catalogue, affectations, demandes, cautions, zone publique
const express = require('express');
const loggerMiddleware = require('../helpers/loggerMiddleware');
const jwtFunctions = require('../jwt');
const rateLimiter = require('../helpers/rateLimiter');
const middlewaresFunctions = require('../helpers/middlewares');
const tenuesCtrl = require('../controllers/tenues');
const tenuesPublicCtrl = require('../controllers/tenuesAccesPublic');
const { validerCorps } = require('../helpers/validation');
const tenuesSch = require('../schemas/tenues');
const tenuesPublicSch = require('../schemas/tenuesAccesPublic');
const router = express.Router();

//Tenues - Catalogue
router.get('/tenues/getPersonnesSuggested',     loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['tenuesCatalogue_lecture']),                                             tenuesCtrl.getPersonnesSuggested);
router.get('/tenues/getCatalogue',              loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['tenuesCatalogue_lecture']),                                             tenuesCtrl.getCatalogue);
router.post('/tenues/addCatalogue',             loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['tenuesCatalogue_ajout']),        loggerMiddleware.modificationLogger(), validerCorps(tenuesSch.addCatalogue), tenuesCtrl.addCatalogue);
router.post('/tenues/updateCatalogue',          loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['tenuesCatalogue_modification']), loggerMiddleware.modificationLogger(), validerCorps(tenuesSch.updateCatalogue), tenuesCtrl.updateCatalogue);
router.post('/tenues/deleteCatalogue',          loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['tenuesCatalogue_suppression']),  loggerMiddleware.suppressionLogger(),  validerCorps(tenuesSch.deleteCatalogue), tenuesCtrl.deleteCatalogue);
//Export
router.get('/tenues/exporterCatalogue',         loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['tenuesCatalogue_lecture']), tenuesCtrl.exporterCatalogue);
//Tenues - Affectations
router.get('/tenues/getAffectations',              loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['tenues_lecture']),                                             tenuesCtrl.getAffectations);
router.get('/tenues/getAffectationsRow',           loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['tenues_lecture']),                                             tenuesCtrl.getAffectationsRow);
router.post('/tenues/addAffectations',             loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['tenues_ajout']),        loggerMiddleware.modificationLogger(), validerCorps(tenuesSch.addAffectations), tenuesCtrl.addAffectations);
router.post('/tenues/updateAffectations',          loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['tenues_modification']), loggerMiddleware.modificationLogger(), validerCorps(tenuesSch.updateAffectations), tenuesCtrl.updateAffectations);
router.post('/tenues/plannifierRetourMassifTenue', loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['tenues_modification']), loggerMiddleware.modificationLogger(), validerCorps(tenuesSch.plannifierRetourMassifTenue), tenuesCtrl.plannifierRetourMassifTenue);
router.post('/tenues/deleteAffectations',          loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['tenues_suppression']),  loggerMiddleware.suppressionLogger(),  validerCorps(tenuesSch.deleteAffectations), tenuesCtrl.deleteAffectations);
router.post('/tenues/deleteMassifAffectations',    loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['tenues_suppression']),  loggerMiddleware.suppressionLogger(),  validerCorps(tenuesSch.deleteMassifAffectations), tenuesCtrl.deleteMassifAffectations);
//Export
router.get('/tenues/exporterAffectations',         loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['tenues_lecture']),                                             tenuesCtrl.exporterAffectations);
// DEMANDES DE REMPLACEMENT ET PRET
router.post('/tenues/reponseDemandeRemplacement',  loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['tenues_modification']), loggerMiddleware.modificationLogger(), validerCorps(tenuesSch.reponseDemandeRemplacement), tenuesCtrl.reponseDemandeRemplacement);
router.post('/tenues/reponseDemandePret',          loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['tenues_modification']), loggerMiddleware.modificationLogger(), validerCorps(tenuesSch.reponseDemandePret), tenuesCtrl.reponseDemandePret);
//Tenues - Cautions
router.get('/tenues/getCautions',     loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['cautions_lecture']),                                             tenuesCtrl.getCautions);
router.get('/tenues/getCautionsRow',  loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['cautions_lecture']),                                             tenuesCtrl.getCautionsRow);
router.post('/tenues/addCautions',    loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['cautions_ajout']),        loggerMiddleware.modificationLogger(), validerCorps(tenuesSch.addCautions), tenuesCtrl.addCautions);
router.post('/tenues/updateCautions', loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['cautions_modification']), loggerMiddleware.modificationLogger(), validerCorps(tenuesSch.updateCautions), tenuesCtrl.updateCautions);
router.post('/tenues/deleteCautions', loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['cautions_suppression']),  loggerMiddleware.suppressionLogger(),  validerCorps(tenuesSch.deleteCautions), tenuesCtrl.deleteCautions);
//Tenues - ZONE PUBLIQUE
router.post('/tenuesPublic/requestAuthentification',     rateLimiter.limiterCompte(), middlewaresFunctions.checkFunctionnalityBenevolesEnabled(),                                    loggerMiddleware.httpLogger(),       validerCorps(tenuesPublicSch.requestAuthentification), tenuesPublicCtrl.requestAuthentification);
router.post('/tenuesPublic/authenticateWithCode',        rateLimiter.limiterCodePublic(), middlewaresFunctions.checkFunctionnalityBenevolesEnabled(),                                    loggerMiddleware.httpLogger(),       validerCorps(tenuesPublicSch.authenticateWithCode), tenuesPublicCtrl.authenticateWithCode);
router.post('/tenuesPublic/getTenuesDetailsPublic',      middlewaresFunctions.checkFunctionnalityBenevolesEnabled(), jwtFunctions.decryptPublicToken(), loggerMiddleware.httpLogger(),       tenuesPublicCtrl.getTenuesDetailsPublic);
router.post('/tenuesPublic/seDeconnecterTenuesPublic',   middlewaresFunctions.checkFunctionnalityBenevolesEnabled(), jwtFunctions.decryptPublicToken(), loggerMiddleware.httpLogger(),       tenuesPublicCtrl.seDeconnecterTenuesPublic);
router.post('/tenuesPublic/demandeRemplacement',         middlewaresFunctions.checkFunctionnalityBenevolesEnabled(), jwtFunctions.decryptPublicToken(), loggerMiddleware.httpLogger(),       validerCorps(tenuesPublicSch.demandeRemplacement), tenuesPublicCtrl.demandeRemplacement);
router.post('/tenuesPublic/demandePret',                 middlewaresFunctions.checkFunctionnalityBenevolesEnabled(), jwtFunctions.decryptPublicToken(), loggerMiddleware.httpLogger(),       validerCorps(tenuesPublicSch.demandePret), tenuesPublicCtrl.demandePret);

module.exports = router;
