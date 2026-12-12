// Routes : Documents et images servis par le backend
const express = require('express');
const loggerMiddleware = require('../helpers/loggerMiddleware');
const jwtFunctions = require('../jwt');
const serveDocumentsCtrl = require('../controllers/serveDocuments');
const { validerCorps } = require('../helpers/validation');
const serveDocumentsSch = require('../schemas/serveDocuments');
const router = express.Router();

//get images and documents from secured backend
router.post(
    '/getSecureFile/centresCouts',
    loggerMiddleware.httpLogger(),
    jwtFunctions.verifyJWTandProfile(['cout_lecture']),
    validerCorps(serveDocumentsSch.centresCouts),
    serveDocumentsCtrl.centresCouts,
);
router.post(
    '/getSecureFile/commandes',
    loggerMiddleware.httpLogger(),
    jwtFunctions.verifyJWTandProfile(['commande_lecture']),
    validerCorps(serveDocumentsSch.commandes),
    serveDocumentsCtrl.commandes,
);
router.post(
    '/getSecureFile/vehicules',
    loggerMiddleware.httpLogger(),
    jwtFunctions.verifyJWTandProfile(['vehicules_lecture']),
    validerCorps(serveDocumentsSch.vehicules),
    serveDocumentsCtrl.vehicules,
);
router.post(
    '/getSecureFile/vhfCanaux',
    loggerMiddleware.httpLogger(),
    jwtFunctions.verifyJWTandProfile(['vhf_canal_lecture']),
    validerCorps(serveDocumentsSch.vhfCanaux),
    serveDocumentsCtrl.vhfCanaux,
);
router.post(
    '/getSecureFile/vhfEquipements',
    loggerMiddleware.httpLogger(),
    jwtFunctions.verifyJWTandProfile(['vhf_equipement_lecture']),
    validerCorps(serveDocumentsSch.vhfEquipements),
    serveDocumentsCtrl.vhfEquipements,
);
router.post(
    '/getSecureFile/vhfPlans',
    loggerMiddleware.httpLogger(),
    jwtFunctions.verifyJWTandProfile(['vhf_plan_lecture']),
    validerCorps(serveDocumentsSch.vhfPlans),
    serveDocumentsCtrl.vhfPlans,
);
router.post(
    '/getSecureFile/temp',
    loggerMiddleware.httpLogger(),
    jwtFunctions.verifyJWTandProfile(['connexion_connexion']),
    validerCorps(serveDocumentsSch.temp),
    serveDocumentsCtrl.temp,
);

module.exports = router;
