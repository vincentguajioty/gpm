// Routes : Référentiels, messages généraux, tâches
const express = require('express');
const loggerMiddleware = require('../helpers/loggerMiddleware');
const jwtFunctions = require('../jwt');
const middlewaresFunctions = require('../helpers/middlewares');
const referentielsCtrl = require('../controllers/referentiels');
const messagesGenerauxCtrl = require('../controllers/messagesGeneraux');
const toDoListCtrl = require('../controllers/toDoList');
const { validerCorps } = require('../helpers/validation');
const referentielsSch = require('../schemas/referentiels');
const messagesGenerauxSch = require('../schemas/messagesGeneraux');
const toDoListSch = require('../schemas/toDoList');
const router = express.Router();

//referentiels
router.get('/referentiels/getReferentiels',                   loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['typesLots_lecture']),                                                                  referentielsCtrl.getReferentiels);
router.post('/referentiels/getOneReferentiel',                loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['typesLots_lecture']),                                                                  validerCorps(referentielsSch.getOneReferentiel), referentielsCtrl.getOneReferentiel);
router.post('/referentiels/addReferentiel',                   loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['typesLots_ajout']),                             loggerMiddleware.modificationLogger(), validerCorps(referentielsSch.addReferentiel), referentielsCtrl.addReferentiel);
router.post('/referentiels/getCatalogueForReferentielForm',   loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['typesLots_modification', 'catalogue_lecture']),                                        validerCorps(referentielsSch.getCatalogueForReferentielForm), referentielsCtrl.getCatalogueForReferentielForm);
router.post('/referentiels/updateReferentiel',                loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['typesLots_modification']),                      loggerMiddleware.modificationLogger(), validerCorps(referentielsSch.updateReferentiel), referentielsCtrl.updateReferentiel);
router.post('/referentiels/deleteReferentiel',                loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['typesLots_suppression']),                       loggerMiddleware.suppressionLogger(),  validerCorps(referentielsSch.deleteReferentiel), referentielsCtrl.deleteReferentiel);

//Messages généraux
router.get('/messagesGeneraux/getMessagesPublics',            loggerMiddleware.httpLogger(),                                                                                                    messagesGenerauxCtrl.getMessagesPublics);
router.get('/messagesGeneraux/getAllMessages',                loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['connexion_connexion']),                                         messagesGenerauxCtrl.getAllMessages);
router.get('/messagesGeneraux/getMessagesTypes',              loggerMiddleware.httpLogger(),                                                                                                    messagesGenerauxCtrl.getMessagesTypes);
router.post('/messagesGeneraux/addMessage',                   loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['messages_ajout']),       loggerMiddleware.modificationLogger(), validerCorps(messagesGenerauxSch.addMessage), messagesGenerauxCtrl.addMessage);
router.post('/messagesGeneraux/updateMessage',                loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['messages_ajout']),       loggerMiddleware.modificationLogger(), validerCorps(messagesGenerauxSch.updateMessage), messagesGenerauxCtrl.updateMessage);
router.post('/messagesGeneraux/deleteMessage',                loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['messages_suppression']), loggerMiddleware.suppressionLogger(),  validerCorps(messagesGenerauxSch.deleteMessage), messagesGenerauxCtrl.deleteMessage);
router.post('/messagesGeneraux/messageMail',                  loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['contactMailGroupe']),                                           validerCorps(messagesGenerauxSch.messageMail), messagesGenerauxCtrl.messageMail);

//ToDoList
router.get('/todolist/getPersonsForTDL',      loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['todolist_lecture']),                                                                                    toDoListCtrl.getPersonsForTDL);
router.get('/todolist/getPioritesForTDL',     loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['connexion_connexion']),                                                                                 toDoListCtrl.getPioritesForTDL);
router.get('/todolist/getAllTDL',             loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['todolist_lecture']),                                                                                    toDoListCtrl.getAllTDL);
router.post('/todolist/getOneTDL',            loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['connexion_connexion']),   middlewaresFunctions.hisOwnTdl(),                                             validerCorps(toDoListSch.getOneTDL), toDoListCtrl.getOneTDL);
router.get('/todolist/getUnaffectedTDL',      loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['todolist_lecture']),                                                                                    toDoListCtrl.getUnaffectedTDL);
router.get('/todolist/getClosedTDL',          loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['todolist_lecture']),                                                                                    toDoListCtrl.getClosedTDL);
router.post('/todolist/getTDLonePerson',      loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['connexion_connexion']),   middlewaresFunctions.hisOwnTdlArray(),                                        validerCorps(toDoListSch.getTDLonePerson), toDoListCtrl.getTDLonePerson);
router.post('/todolist/addTDL',               loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['connexion_connexion']),   middlewaresFunctions.addToHimself(),   loggerMiddleware.modificationLogger(), validerCorps(toDoListSch.addTDL), toDoListCtrl.addTDL);
router.post('/todolist/updateTDLAffectation', loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['todolist_modification']),                                        loggerMiddleware.modificationLogger(), validerCorps(toDoListSch.updateTDLAffectation), toDoListCtrl.updateTDLAffectation);
router.post('/todolist/updateTDL',            loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['connexion_connexion']),   middlewaresFunctions.editHisOwnTdl(),  loggerMiddleware.modificationLogger(), validerCorps(toDoListSch.updateTDL), toDoListCtrl.updateTDL);
router.post('/todolist/completedTDL',         loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['connexion_connexion']),   middlewaresFunctions.editHisOwnTdl(),  loggerMiddleware.modificationLogger(), validerCorps(toDoListSch.completedTDL), toDoListCtrl.completedTDL);
router.post('/todolist/unCompletedTDL',       loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['connexion_connexion']),   middlewaresFunctions.editHisOwnTdl(),  loggerMiddleware.modificationLogger(), validerCorps(toDoListSch.unCompletedTDL), toDoListCtrl.unCompletedTDL);
router.post('/todolist/duplicateTDL',         loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['todolist_modification']),                                        loggerMiddleware.modificationLogger(), validerCorps(toDoListSch.duplicateTDL), toDoListCtrl.duplicateTDL);
router.post('/todolist/deleteTDL',            loggerMiddleware.httpLogger(), jwtFunctions.verifyJWTandProfile(['todolist_modification']),                                        loggerMiddleware.suppressionLogger(),  validerCorps(toDoListSch.deleteTDL), toDoListCtrl.deleteTDL);

module.exports = router;
