// Routes : Réserves : conteneurs, inventaires, matériels ; transferts vers les lots
const express = require('express');
const loggerMiddleware = require('../helpers/loggerMiddleware');
const jwtFunctions = require('../jwt');
const reservesConteneursCtrl = require('../controllers/reservesConteneurs');
const reservesMaterielsCtrl = require('../controllers/reservesMateriels');
const transfertsCtrl = require('../controllers/transferts');
const { validerCorps } = require('../helpers/validation');
const reservesConteneursSch = require('../schemas/reservesConteneurs');
const reservesMaterielsSch = require('../schemas/reservesMateriels');
const transfertsSch = require('../schemas/transferts');
const router = express.Router();

//RESERVES - Conteneurs
router.get(
    '/reserves/getConteneurs',
    loggerMiddleware.httpLogger(),
    jwtFunctions.verifyJWTandProfile(['reserve_lecture']),
    reservesConteneursCtrl.getConteneurs,
);
router.post(
    '/reserves/getOneConteneur',
    loggerMiddleware.httpLogger(),
    jwtFunctions.verifyJWTandProfile(['reserve_lecture']),
    validerCorps(reservesConteneursSch.getOneConteneur),
    reservesConteneursCtrl.getOneConteneur,
);
router.post(
    '/reserves/addConteneur',
    loggerMiddleware.httpLogger(),
    jwtFunctions.verifyJWTandProfile(['reserve_ajout']),
    loggerMiddleware.modificationLogger(),
    validerCorps(reservesConteneursSch.addConteneur),
    reservesConteneursCtrl.addConteneur,
);
router.post(
    '/reserves/updateConteneur',
    loggerMiddleware.httpLogger(),
    jwtFunctions.verifyJWTandProfile(['reserve_modification']),
    loggerMiddleware.modificationLogger(),
    validerCorps(reservesConteneursSch.updateConteneur),
    reservesConteneursCtrl.updateConteneur,
);
router.post(
    '/reserves/reserveConteneurDelete',
    loggerMiddleware.httpLogger(),
    jwtFunctions.verifyJWTandProfile(['reserve_suppression']),
    loggerMiddleware.suppressionLogger(),
    validerCorps(reservesConteneursSch.reserveConteneurDelete),
    reservesConteneursCtrl.reserveConteneurDelete,
);
//RESERVES - Exports
router.get(
    '/reserves/exporterReservesEtendues',
    loggerMiddleware.httpLogger(),
    jwtFunctions.verifyJWTandProfile(['reserve_lecture']),
    reservesConteneursCtrl.exporterReservesEtendues,
);
//RESERVES - Conteneurs - Inventaires
router.post(
    '/reserves/getOneInventaireForDisplay',
    loggerMiddleware.httpLogger(),
    jwtFunctions.verifyJWTandProfile(['reserve_lecture']),
    validerCorps(reservesConteneursSch.getOneInventaireForDisplay),
    reservesConteneursCtrl.getOneInventaireForDisplay,
);
router.post(
    '/reserves/startInventaire',
    loggerMiddleware.httpLogger(),
    jwtFunctions.verifyJWTandProfile(['reserve_modification']),
    loggerMiddleware.modificationLogger(),
    validerCorps(reservesConteneursSch.startInventaire),
    reservesConteneursCtrl.startInventaire,
);
router.post(
    '/reserves/getAllElementsInventaireEnCours',
    loggerMiddleware.httpLogger(),
    jwtFunctions.verifyJWTandProfile(['reserve_lecture']),
    validerCorps(reservesConteneursSch.getAllElementsInventaireEnCours),
    reservesConteneursCtrl.getAllElementsInventaireEnCours,
);
router.post(
    '/reserves/reserveInventaireCancel',
    loggerMiddleware.httpLogger(),
    jwtFunctions.verifyJWTandProfile(['reserve_modification']),
    loggerMiddleware.suppressionLogger(),
    validerCorps(reservesConteneursSch.reserveInventaireCancel),
    reservesConteneursCtrl.reserveInventaireCancel,
);
router.post(
    '/reserves/reserveInventaireDelete',
    loggerMiddleware.httpLogger(),
    jwtFunctions.verifyJWTandProfile(['reserve_suppression']),
    loggerMiddleware.suppressionLogger(),
    validerCorps(reservesConteneursSch.reserveInventaireDelete),
    reservesConteneursCtrl.reserveInventaireDelete,
);
//RESERVES - Matériels
router.post(
    '/reserves/getReservesMateriels',
    loggerMiddleware.httpLogger(),
    jwtFunctions.verifyJWTandProfile(['reserve_lecture']),
    validerCorps(reservesMaterielsSch.getReservesMateriels),
    reservesMaterielsCtrl.getReservesMateriels,
);
router.post(
    '/reserves/getOneReservesMateriel',
    loggerMiddleware.httpLogger(),
    jwtFunctions.verifyJWTandProfile(['reserve_lecture']),
    validerCorps(reservesMaterielsSch.getOneReservesMateriel),
    reservesMaterielsCtrl.getOneReservesMateriel,
);
router.post(
    '/reserves/addReservesMateriels',
    loggerMiddleware.httpLogger(),
    jwtFunctions.verifyJWTandProfile(['reserve_ajout']),
    loggerMiddleware.modificationLogger(),
    validerCorps(reservesMaterielsSch.addReservesMateriels),
    reservesMaterielsCtrl.addReservesMateriels,
);
router.post(
    '/reserves/updateReservesMateriels',
    loggerMiddleware.httpLogger(),
    jwtFunctions.verifyJWTandProfile(['reserve_modification']),
    loggerMiddleware.modificationLogger(),
    validerCorps(reservesMaterielsSch.updateReservesMateriels),
    reservesMaterielsCtrl.updateReservesMateriels,
);
router.post(
    '/reserves/materielsReservesDelete',
    loggerMiddleware.httpLogger(),
    jwtFunctions.verifyJWTandProfile(['reserve_suppression']),
    loggerMiddleware.suppressionLogger(),
    validerCorps(reservesMaterielsSch.materielsReservesDelete),
    reservesMaterielsCtrl.materielsReservesDelete,
);

//TRANSFERTS - Lots
router.post(
    '/transferts/getReservesOpeForOneTransfert',
    loggerMiddleware.httpLogger(),
    jwtFunctions.verifyJWTandProfile(['reserve_ReserveVersLot']),
    validerCorps(transfertsSch.getReservesOpeForOneTransfert),
    transfertsCtrl.getReservesOpeForOneTransfert,
);
router.post(
    '/transferts/opererTransfertReserveLot',
    loggerMiddleware.httpLogger(),
    jwtFunctions.verifyJWTandProfile(['reserve_ReserveVersLot']),
    loggerMiddleware.modificationLogger(),
    validerCorps(transfertsSch.opererTransfertReserveLot),
    transfertsCtrl.opererTransfertReserveLot,
);

module.exports = router;
