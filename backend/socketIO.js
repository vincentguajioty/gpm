const db = require('./db');
const logger = require('./winstonLogger');
const jwtFunctions = require('./jwt');
const inventaires = require('./helpers/inventaires');
const consommationsBenevoles = require('./helpers/consommationsBenevoles');
const { instrument } = require('@socket.io/admin-ui');
const { validerSocket } = require('./helpers/validation');
const schemasSockets = require('./schemas/sockets');

// Origines autorisées (CORS de l'API et de socket.io) : CORS_ORIGINS, une ou plusieurs séparées par des virgules
const originesAutorisees = () =>
    String(process.env.CORS_ORIGINS || '')
        .split(',')
        .map((origine) => origine.trim())
        .filter((origine) => origine.length > 0);

// Console d'administration socket.io : active seulement si SOCKET_IO_MONITOR vaut explicitement 1 ou true
// (avant : comparaison « == true », et l'origine https://admin.socket.io autorisée même console désactivée)
const consoleSupervisionActive = () =>
    ['1', 'true'].includes(
        String(process.env.SOCKET_IO_MONITOR || '')
            .trim()
            .toLowerCase(),
    );

// Identifiant numérique strictement positif (nombre ou texte de chiffres)
const identifiantValide = (valeur) => /^[1-9][0-9]{0,9}$/.test(String(valeur ?? ''));
const quantiteValide = (valeur) => /^-?[0-9]{1,6}$/.test(String(valeur ?? ''));

// Nom de salle attendu : préfixe imposé suivi d'un identifiant
const salleValide = (salle, prefixe) =>
    typeof salle === 'string' &&
    salle.startsWith(prefixe) &&
    identifiantValide(salle.slice(prefixe.length));

// Étape d'une consommation publique : 'saisie', 'reconditionnement', 'close', ou null si elle n'existe pas
const etatConsommation = async (idConsommation) => {
    if (!identifiantValide(idConsommation)) {
        return null;
    }
    const consommation = await db.query(
        'SELECT declarationEnCours, reapproEnCours FROM LOTS_CONSOMMATION WHERE idConsommation = :idConsommation;',
        { idConsommation: idConsommation },
    );
    if (consommation.length != 1) {
        return null;
    }
    if (consommation[0].declarationEnCours && consommation[0].reapproEnCours) {
        return 'reconditionnement';
    }
    if (consommation[0].declarationEnCours) {
        return 'saisie';
    }
    return 'close';
};

// La ligne appartient-elle à cette consommation ?
const ligneDeLaConsommation = async (idConsommationMateriel, idConsommation) => {
    if (!identifiantValide(idConsommationMateriel)) {
        return false;
    }
    const ligne = await db.query(
        'SELECT idConsommationMateriel FROM LOTS_CONSOMMATION_MATERIEL WHERE idConsommationMateriel = :idConsommationMateriel AND idConsommation = :idConsommation;',
        { idConsommationMateriel: idConsommationMateriel, idConsommation: idConsommation },
    );
    return ligne.length == 1;
};

const refuser = (evenement, data) => {
    logger.warn(
        'Socket.io - ' +
            evenement +
            ' refusé (consommation absente, close, à une autre étape, ou ligne étrangère)',
        {
            idConsommation: data?.idConsommation,
            idConsommationMateriel: data?.idConsommationMateriel,
        },
    );
};

const socketInterface = async (http) => {
    try {
        let config = await db.query(`
            SELECT
                *
            FROM
                CONFIG
        `);
        config = config[0];

        const socketIO = require('socket.io')(http, {
            cors: {
                origin: consoleSupervisionActive()
                    ? [...originesAutorisees(), 'https://admin.socket.io']
                    : originesAutorisees(),
                methods: ['GET', 'POST'],
                credentials: true,
                allowedHeaders: ['token'],
            },
        });

        if (consoleSupervisionActive()) {
            logger.debug('SOCKETIO Monitor activé');
            instrument(socketIO, {
                auth: {
                    type: 'basic',
                    username: process.env.SOCKET_IO_MONITOR_USER,
                    password: process.env.SOCKET_IO_MONITOR_PWD,
                },
                namespaceName: process.env.SOCKET_IO_MONITOR_NAMESPACE,
            });
        }

        socketIO.on('connection', (socket) => {
            logger.debug(`${socket.id} user just connected!`);

            // Gestionnaire protégé : une erreur est journalisée sans arrêter le serveur (avant : promesse rejetée non
            // interceptée). Données vérifiées par le schéma de l'événement (schemas/sockets.js), s'il en a un : refusées,
            // le traitement n'est pas exécuté
            const gerer = (evenement, traitement) => {
                const traitementVerifie = schemasSockets[evenement]
                    ? validerSocket(evenement, schemasSockets[evenement], traitement)
                    : traitement;
                socket.on(evenement, async (data) => {
                    try {
                        await traitementVerifie(data);
                    } catch (error) {
                        logger.error('Socket.io - erreur sur ' + evenement);
                        logger.error(error);
                    }
                });
            };
            const authentifie = (roles) =>
                jwtFunctions.verifyJWTforSocketIO(socket.handshake.headers.token, roles);

            socket.on('disconnect', () => {
                logger.debug('A user disconnected');
            });

            //---- Inventaires des lots ----
            // Seule une salle « lot-<numéro> » peut être rejointe (avant : n'importe quel nom, dont les salles des
            // consommations et des réserves)
            gerer('lot_inventaire_join', async (data) => {
                if (!salleValide(data, 'lot-')) {
                    return;
                }
                if ((await authentifie(['lots_lecture'])) === true) {
                    logger.debug('User dans inventaire lot ' + data);
                    socket.join(data);
                }
            });

            gerer('lot_inventaire_update', async (data) => {
                if (
                    (await authentifie(['lots_modification'])) === true &&
                    identifiantValide(data?.idInventaire)
                ) {
                    await inventaires.updateInventaireLotItem(data);
                    socketIO
                        .to('lot-' + data.idInventaire)
                        .emit('lot_inventaire_updateYourElement', data);
                }
            });

            gerer('lot_inventaire_demandePopullationPrecedente', async (data) => {
                if (
                    (await authentifie(['lots_modification'])) === true &&
                    identifiantValide(data?.idInventaire)
                ) {
                    await inventaires.initiateOldValuesInventaireLot(data.idInventaire);
                    socketIO.to('lot-' + data.idInventaire).emit('lot_inventaire_reloadPage');
                }
            });

            gerer('lot_inventaire_validate', async (data) => {
                if (
                    (await authentifie(['lots_modification'])) === true &&
                    identifiantValide(data?.idInventaire)
                ) {
                    socketIO.to('lot-' + data.idInventaire).emit('lot_inventaire_validate');
                    await inventaires.validerInventaireLot(data.idInventaire, data.commentaire);
                }
            });

            //---- Inventaires des réserves ----
            gerer('reserve_inventaire_join', async (data) => {
                if (!salleValide(data, 'reserve-')) {
                    return;
                }
                if ((await authentifie(['reserve_lecture'])) === true) {
                    logger.debug('User dans inventaire réserve ' + data);
                    socket.join(data);
                }
            });

            gerer('reserve_inventaire_update', async (data) => {
                if (
                    (await authentifie(['reserve_modification'])) === true &&
                    identifiantValide(data?.idReserveInventaire)
                ) {
                    await inventaires.updateInventaireReserveItem(data);
                    socketIO
                        .to('reserve-' + data.idReserveInventaire)
                        .emit('reserve_inventaire_updateYourElement', data);
                }
            });

            gerer('reserve_inventaire_demandePopullationPrecedente', async (data) => {
                if (
                    (await authentifie(['reserve_modification'])) === true &&
                    identifiantValide(data?.idReserveInventaire)
                ) {
                    await inventaires.initiateOldValuesInventaireReserve(data.idReserveInventaire);
                    socketIO
                        .to('reserve-' + data.idReserveInventaire)
                        .emit('reserve_inventaire_reloadPage');
                }
            });

            gerer('reserve_inventaire_validate', async (data) => {
                if (
                    (await authentifie(['reserve_modification'])) === true &&
                    identifiantValide(data?.idReserveInventaire)
                ) {
                    socketIO
                        .to('reserve-' + data.idReserveInventaire)
                        .emit('reserve_inventaire_validate');
                    await inventaires.validerInventaireReserve(
                        data.idReserveInventaire,
                        data.commentaire,
                    );
                }
            });

            //---- Consommations espace public ----
            // Espace public sans compte (par conception) : chaque événement vérifie maintenant que la consommation
            // existe, qu'elle est à la bonne étape (saisie, puis reconditionnement) et que la ligne visée lui appartient.
            // Avant : n'importe qui modifiait ou supprimait les lignes de n'importe quel rapport, même clos.
            if (config.consommation_benevoles == true) {
                gerer('consommation_join_evenement', async (data) => {
                    if (!salleValide(data, 'consommation-')) {
                        return;
                    }
                    if (
                        (await etatConsommation(Number(data.slice('consommation-'.length)))) ===
                        null
                    ) {
                        return;
                    }
                    logger.debug('User dans le suivi de conso ' + data);
                    socket.join(data);
                });

                gerer('consommation_addElement', async (data) => {
                    if (
                        !identifiantValide(data?.idLot) ||
                        !identifiantValide(data?.idMaterielCatalogue) ||
                        !quantiteValide(data?.quantiteConsommation)
                    ) {
                        return refuser('consommation_addElement', data);
                    }
                    if ((await etatConsommation(data.idConsommation)) !== 'saisie') {
                        return refuser('consommation_addElement', data);
                    }
                    let newElement = await consommationsBenevoles.ajouterItemConsommation(data);
                    socketIO
                        .to('consommation-' + data.idConsommation)
                        .emit('consommation_addElement', newElement);
                });

                gerer('consommation_updateElement', async (data) => {
                    if (
                        !identifiantValide(data?.idLot) ||
                        !identifiantValide(data?.idMaterielCatalogue) ||
                        !quantiteValide(data?.quantiteConsommation)
                    ) {
                        return refuser('consommation_updateElement', data);
                    }
                    if (
                        (await etatConsommation(data.idConsommation)) !== 'saisie' ||
                        !(await ligneDeLaConsommation(
                            data.idConsommationMateriel,
                            data.idConsommation,
                        ))
                    ) {
                        return refuser('consommation_updateElement', data);
                    }
                    let result = await consommationsBenevoles.updateItemConsommation(data);
                    socketIO
                        .to('consommation-' + data.idConsommation)
                        .emit('consommation_updateElement', result);
                });

                gerer('consommation_deleteElement', async (data) => {
                    if (
                        (await etatConsommation(data?.idConsommation)) !== 'saisie' ||
                        !(await ligneDeLaConsommation(
                            data.idConsommationMateriel,
                            data.idConsommation,
                        ))
                    ) {
                        return refuser('consommation_deleteElement', data);
                    }
                    await consommationsBenevoles.supprimerItemConsommation(
                        data.idConsommationMateriel,
                    );
                    socketIO
                        .to('consommation-' + data.idConsommation)
                        .emit('consommation_deleteElement', {
                            idConsommationMateriel: data.idConsommationMateriel,
                        });
                });

                gerer('consommation_terminerSaisie', async (data) => {
                    if ((await etatConsommation(data?.idConsommation)) !== 'saisie') {
                        return refuser('consommation_terminerSaisie', data);
                    }
                    await consommationsBenevoles.terminerSaisieConsommation(data);
                    socketIO
                        .to('consommation-' + data.idConsommation)
                        .emit('consommation_reloadPage');
                });

                gerer('consommation_updateRecond', async (data) => {
                    if (
                        (await etatConsommation(data?.idConsommation)) !== 'reconditionnement' ||
                        !(await ligneDeLaConsommation(
                            data.idConsommationMateriel,
                            data.idConsommation,
                        ))
                    ) {
                        return refuser('consommation_updateRecond', data);
                    }
                    let result =
                        await consommationsBenevoles.updateReconditionnementConsommation(data);
                    socketIO
                        .to('consommation-' + data.idConsommation)
                        .emit('consommation_updateElement', result);
                });

                gerer('consommation_terminerReconditionnement', async (data) => {
                    if ((await etatConsommation(data?.idConsommation)) !== 'reconditionnement') {
                        return refuser('consommation_terminerReconditionnement', data);
                    }
                    await consommationsBenevoles.terminerReconditionnementConsommation(data);
                    socketIO
                        .to('consommation-' + data.idConsommation)
                        .emit('consommation_reloadPage');
                });
            }
        });
    } catch (error) {
        logger.error(error);
    }
};

module.exports = {
    originesAutorisees,
    socketInterface,
};
