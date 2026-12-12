// Configuration (.env) chargée une seule fois, avant tout module qui lit process.env
require('dotenv').config({ quiet: true });

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const schedule = require('node-schedule');

const logger = require('./winstonLogger');
const processMAJ = require('./processMAJ');
const comptesUtilisateurs = require('./helpers/comptesUtilisateurs');
const conformite = require('./helpers/conformite');
const consommationsBenevoles = require('./helpers/consommationsBenevoles');
const tachesPlanifiees = require('./helpers/tachesPlanifiees');
const fonctionsMail = require('./helpers/fonctionsMail');
const fonctionsLDAP = require('./helpers/fonctionsLDAP');
const fonctionsSocketIO = require('./socketIO.js');
const jwtFunctions = require('./jwt');
const rateLimiter = require('./helpers/rateLimiter');
const contexteRequete = require('./helpers/contexteRequete');

// Filets de sécurité : une promesse rejetée non gérée est journalisée au lieu d'arrêter le backend ;
// une exception non interceptée laisse le processus dans un état incertain : journalisée puis arrêt (redémarré par Docker).
process.on('unhandledRejection', (reason) => {
    logger.error('Promesse rejetée non gérée');
    logger.error(reason instanceof Error ? reason.stack : reason);
});
process.on('uncaughtException', (error) => {
    logger.error('Exception non interceptée, arrêt du backend');
    logger.error(error && error.stack ? error.stack : error);
    setTimeout(() => process.exit(1), 500);
});

const app = express();
const http = require('http').Server(app);

// IP réelle du client derrière le reverse proxy (TRUST_PROXY), utilisée par la limitation de débit et les journaux
rateLimiter.configurerProxy(app);

// Contexte de la requête : les journaux émis pendant son traitement indiquent l'IP et l'utilisateur
app.use(contexteRequete.middlewareExpress);

// En-têtes de sécurité HTTP et masquage de X-Powered-By
app.use(helmet());

app.use(express.json());

// CORS_ORIGINS : une ou plusieurs origines séparées par des virgules (avant : une seule, la chaîne entière servant
// d'origine). Plus de cookie de session : express-session, cookie-parser et body-parser sont retirés (l'authentification
// est entièrement par JWT ; la session Express réutilisait le secret JWT et gardait en mémoire tout l'utilisateur).
app.use(
    cors({
        origin: fonctionsSocketIO.originesAutorisees(),
        methods: ['GET', 'POST'],
        credentials: true,
    }),
);

// Routes par domaine (dossier routes/), dans l'ordre de l'ancien routes.js
app.use('/', require('./routes/connexion'));
app.use('/', require('./routes/listes'));
app.use('/', require('./routes/operationnel'));
app.use('/', require('./routes/reserves'));
app.use('/', require('./routes/commandes'));
app.use('/', require('./routes/vehicules'));
app.use('/', require('./routes/tenues'));
app.use('/', require('./routes/vhf'));
app.use('/', require('./routes/communs'));
app.use('/', require('./routes/parametres'));
app.use('/', require('./routes/documents'));

// Route inconnue
app.use((req, res) => {
    res.sendStatus(404);
});

// Gestionnaire d'erreurs global : aucune pile d'appels ni détail interne n'est renvoyé au client,
// quel que soit NODE_ENV (le gestionnaire par défaut d'Express les affiche hors production)
app.use((err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }
    // Erreurs du parseur JSON (corps illisible, trop volumineux...) : erreurs client, renvoyées avec leur code HTTP
    const status =
        Number.isInteger(err.status) && err.status >= 400 && err.status < 500 ? err.status : 500;
    if (status === 500) {
        logger.error('Erreur non gérée sur ' + req.method + ' ' + req.originalUrl);
        logger.error(err && err.stack ? err.stack : err);
    } else {
        logger.warn(
            'Requête rejetée (' +
                status +
                ') sur ' +
                req.method +
                ' ' +
                req.originalUrl +
                ' : ' +
                (err.type || err.message),
        );
    }
    res.sendStatus(status);
});

const startServer = () => {
    http.listen(3001, () => {
        logger.info(`Server listening on ` + 3001);

        fonctionsSocketIO.socketInterface(http);
    });
};

const startApp = async () => {
    try {
        if (process.env.LOCK_DB_UPGRADE == 0) {
            const readyToStart = await processMAJ.majDB();
            if (readyToStart) {
                startServer();
            } else {
                logger.error(
                    'Serveur non-fonctionnel car incident de contrôle/MAJ de la base de données',
                );
                setTimeout(startApp, 10000);
            }
        } else {
            startServer();
        }
    } catch (error) {
        logger.error(error);
        setTimeout(startApp, 10000);
    }
};

startApp();

//Envoi régulier des emails à récurrence définie dans la config
schedule.scheduleJob(process.env.CRON_MAIL_QUEUE, async function () {
    if (http.listening) {
        logger.debug('Lancement cron de dépilement des emails en queue');

        if (process.env.LOCK_ALL_MAIL == 0) {
            logger.debug('Autorisation accordée dans la conf pour envoyer les mails');
            await fonctionsMail.sendMailQueue();
        } else {
            logger.debug(
                'Autorisation refusée dans la conf pour envoyer les mails, aucun traitement lancé',
            );
            await fonctionsMail.clearMailQueue();
        }
        logger.debug('Fin cron de dépilement des emails en queue');
    }
});

//Comptabilisation des rapports de consommation en auto
schedule.scheduleJob(process.env.CRON_CONSOMMATIONS_AUTO, async function () {
    if (http.listening) {
        logger.debug('Lancement cron de comptabilisation de consommations en auto');
        await consommationsBenevoles.comptabiliserToutesConsommations();
        logger.debug('Fin cron de comptabilisation de consommations en auto');
    }
});

//Cron journalier
schedule.scheduleJob(process.env.CRON_DAILY, async function () {
    if (http.listening) {
        logger.info('CRON - Début du CRON');

        //Nettoyage des fichiers temporaires
        tachesPlanifiees.cleanTempFolder();

        //Mise à jour des users AD
        logger.debug('CRON - Début de la mise à jour des users AD');
        await fonctionsLDAP.updateAllUsersFromAD();
        logger.debug('CRON - Fin de la mise à jour des users AD');

        //Kill de tous les tokens pour utilisateurs sans profils
        logger.debug('CRON - Début de suppression de token pour utilisateurs sans profils');
        await fonctionsLDAP.killTokensForNoProfils();
        logger.debug('CRON - Fin de suppression de token pour utilisateurs sans profils');

        //Mise à jour des anticipations de péremption
        logger.debug(
            'CRON - Début de la mise à jour des anticipations de péremption et péremptions à quantités nulles',
        );
        await conformite.updatePeremptionsAnticipations();
        logger.debug(
            'CRON - Fin de la mise à jour des anticipations de péremption et péremptions à quantités nulles',
        );

        //Analyse complète des lots
        logger.debug('CRON - Début de la vérification de conformité de tous les lots');
        await conformite.checkAllConf();
        logger.debug('CRON - Fin de la vérification de conformité de tous les lots');

        //Analyse complète des désinfections de véhicules
        logger.debug('CRON - Début de la vérification des désinfections de tous les véhicules');
        await conformite.checkAllDesinfection();
        logger.debug('CRON - Fin de la vérification des désinfections de tous les véhicule');

        //Analyse complète des maintenances de véhicules
        logger.debug('CRON - Début de la vérification des maintenances de tous les véhicules');
        await conformite.checkAllMaintenance();
        logger.debug('CRON - Fin de la vérification des maintenances de tous les véhicule');

        //Sessions expirées (avant : jamais purgées)
        logger.debug('CRON - Purge des sessions expirées');
        await jwtFunctions.cleanSessionTable();

        //Clean table de reset des tokens
        logger.debug('CRON - Vidage de la table de token de reset de mots de passe');
        await comptesUtilisateurs.clearPwdReinitTable();

        //CNIL - Anonymisation des comptes qui doivent l'être
        logger.debug("CRON - Début de l'anonymisation des comptes CNIL");
        await comptesUtilisateurs.cnilAnonymeCron();
        await comptesUtilisateurs.cleanPersonnesExternes();
        logger.debug("CRON - Fin de l'anonymisation des comptes CNIL");

        //Mise à jour des conditions de notifications et envoi de la notif journaliere
        logger.debug(
            'CRON - Début de la vérification des conditions de notification et envoi de la notif',
        );
        await tachesPlanifiees.notificationsConditionsMAJ();
        await tachesPlanifiees.notificationsMAJpersonne();
        await tachesPlanifiees.queueNotificationJournaliere();
        logger.debug(
            'CRON - Fin de la vérification des conditions de notification et envoi de la notif',
        );

        //Envoi des emails relatifs aux tenues
        logger.debug("CRON - Début d'envoi des notifications tenues");
        await tachesPlanifiees.envoyerNotificationsTenuesBenevoles();
        logger.debug("CRON - Fin d'envoi des notifications tenues");

        logger.info('CRON - Fin du CRON');
    }
});
