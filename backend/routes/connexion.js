// Routes : Connexion, sessions, page d'accueil
const express = require('express');
const loggerMiddleware = require('../helpers/loggerMiddleware');
const jwtFunctions = require('../jwt');
const rateLimiter = require('../helpers/rateLimiter');
const comptesUtilisateurs = require('../helpers/comptesUtilisateurs');
const connexionCtrl = require('../controllers/connexion');
const { validerCorps } = require('../helpers/validation');
const connexionSch = require('../schemas/connexion');
const router = express.Router();

//authentification
router.post('/login',                        rateLimiter.limiterConnexion(), loggerMiddleware.httpLogger(),                                                                                                    validerCorps(connexionSch.login), connexionCtrl.login);
// '/mfaNeeded' supprimée (phase 1) : le code MFA est demandé par /login, une fois le mot de passe validé
router.post('/pwdReinitRequest',             rateLimiter.limiterCompte(), loggerMiddleware.httpLogger(), comptesUtilisateurs.checkPwdReinitEnable(),                                                           validerCorps(connexionSch.pwdReinitRequest), connexionCtrl.pwdReinitRequest);
router.post('/pwdReinitValidate',            rateLimiter.limiterCompte(), loggerMiddleware.httpLogger(),                                                                                                    validerCorps(connexionSch.pwdReinitValidate), connexionCtrl.pwdReinitValidate);
router.post('/refreshToken',                 loggerMiddleware.httpLogger(),                                                                                                    validerCorps(connexionSch.refreshToken), connexionCtrl.refreshToken);
router.post('/dropSession',                  loggerMiddleware.httpLogger(),                                                                                                    validerCorps(connexionSch.dropSession), connexionCtrl.dropSession);
router.get('/getConfig',                     loggerMiddleware.httpLogger(),                                                                                                    connexionCtrl.getConfig);
router.get('/checkLogin',                    loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['connexion_connexion',]),                                        connexionCtrl.checkLogin);
router.get('/getCGU',                        loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['connexion_connexion',]),                                        connexionCtrl.getCGU);
router.post('/acceptCGU',                    loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['connexion_connexion',]),                                        connexionCtrl.acceptCGU);
router.post('/updatePassword',               loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['connexion_connexion',]), loggerMiddleware.modificationLogger(), validerCorps(connexionSch.updatePassword), connexionCtrl.updatePassword);
// '/updatePasswordWithoutCheck' supprimée (phase 1) : mot de passe provisoire changé dans /login
router.post('/getCurrentSessionsOneUser',    loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['connexion_connexion',]),                                        connexionCtrl.getCurrentSessionsOneUser);
router.post('/blackListSession',             loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['connexion_connexion',]), loggerMiddleware.suppressionLogger(),  validerCorps(connexionSch.blackListSession), connexionCtrl.blackListSession);
router.post('/contactDeveloppeur',           loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['connexion_connexion',]),                                        validerCorps(connexionSch.contactDeveloppeur), connexionCtrl.contactDeveloppeur);
router.get('/getIndividualHomePageDetails',  loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['connexion_connexion',]),                                        connexionCtrl.getIndividualHomePageDetails);
router.get('/getHomeCheckList',              loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['connexion_connexion',]),                                        connexionCtrl.getHomeCheckList);

router.get('/', connexionCtrl.alive);

module.exports = router;
