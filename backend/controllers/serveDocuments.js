const { sendSecureFile } = require('../helpers/secureFiles');

// Le nom de fichier reçu est contrôlé (nom simple, sans chemin) et le fichier doit rester dans son dossier :
// sinon 400 ; fichier absent : 404.
exports.centresCouts = (req, res) =>
    sendSecureFile(req, res, 'uploads/centresCouts', req.body.urlFichierDocCouts);

exports.commandes = (req, res) =>
    sendSecureFile(req, res, 'uploads/commandes', req.body.urlFichierDocCommande);

exports.vehicules = (req, res) =>
    sendSecureFile(req, res, 'uploads/vehicules', req.body.urlFichierDocVehicule);

exports.vhfCanaux = (req, res) =>
    sendSecureFile(req, res, 'uploads/vhfCanaux', req.body.urlFichierDocCanalVHF);

exports.vhfEquipements = (req, res) =>
    sendSecureFile(req, res, 'uploads/vhfEquipements', req.body.urlFichierDocVHF);

exports.vhfPlans = (req, res) =>
    sendSecureFile(req, res, 'uploads/vhfPlans', req.body.urlFichierDocPlanVHF);

exports.temp = (req, res) => sendSecureFile(req, res, 'temp', req.body.fileName);
