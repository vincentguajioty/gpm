// Réception des pièces jointes (commandes, centres de coûts, véhicules, VHF) : un seul code pour les 6 dossiers.
// Repris de Neptune (helpers/secureUpload.js), sans relecture des images (sharp n'est pas une dépendance de GPM).
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const multer = require('multer');
const logger = require('../winstonLogger');
const { BACKEND_ROOT } = require('./secureFiles');

// Pièces jointes : PDF, images, bureautique, texte, archives. Exclus : HTML, SVG, XML, scripts et exécutables (un
// fichier servi par le backend ne doit jamais pouvoir être interprété par le navigateur comme une page).
const DOCUMENT_EXTENSIONS = [
    'pdf',
    'jpg',
    'jpeg',
    'png',
    'gif',
    'webp',
    'bmp',
    'tif',
    'tiff',
    'heic',
    'heif',
    'doc',
    'docx',
    'xls',
    'xlsx',
    'ppt',
    'pptx',
    'odt',
    'ods',
    'odp',
    'rtf',
    'txt',
    'csv',
    'zip',
    'msg',
    'eml',
];
const DOCUMENT_MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 Mo

// Extension en minuscules, déduite du nom d'origine (et non du type MIME déclaré par le navigateur)
const getExtension = (originalname) => {
    if (typeof originalname !== 'string' || !originalname.includes('.')) {
        return '';
    }
    return originalname.split('.').pop().toLowerCase();
};

// Supprime un fichier reçu qui ne doit pas être conservé
const discardUploadedFile = async (file) => {
    if (!file || !file.path) {
        return;
    }
    try {
        await fs.promises.unlink(file.path);
    } catch (error) {
        if (error.code !== 'ENOENT') {
            logger.error(error);
        }
    }
};

// Middleware multer pour l'upload d'UN fichier (champ "file") dans "subDir" (dossier fixe défini par le code).
// Nom généré côté serveur : <prefixe>-<horodatage>-<aléa>.<extension autorisée>. Refus : 413 (trop gros),
// 415 (type), 400 (requête invalide ou sans fichier).
const documentUpload = (subDir, prefix) => {
    const upload = multer({
        storage: multer.diskStorage({
            destination: (req, file, callback) => {
                const dossier = path.join(BACKEND_ROOT, subDir);
                fs.mkdir(dossier, { recursive: true }, (err) => callback(err, dossier));
            },
            filename: (req, file, callback) => {
                const ext = getExtension(file.originalname);
                callback(
                    null,
                    `${prefix}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`,
                );
            },
        }),
        limits: {
            fileSize: DOCUMENT_MAX_FILE_SIZE,
            files: 1,
            fields: 20,
            fieldSize: 64 * 1024,
        },
        fileFilter: (req, file, callback) => {
            const ext = getExtension(file.originalname);
            if (!DOCUMENT_EXTENSIONS.includes(ext)) {
                const error = new Error(
                    'Type de fichier non autorisé : ' + (ext || 'sans extension'),
                );
                error.code = 'TYPE_NON_AUTORISE';
                return callback(error);
            }
            callback(null, true);
        },
    }).single('file');

    return (req, res, next) => {
        upload(req, res, (err) => {
            if (err) {
                if (err.code === 'LIMIT_FILE_SIZE') {
                    logger.warn('Upload refusé : fichier trop volumineux ' + req.originalUrl);
                    return res.sendStatus(413);
                }
                if (err.code === 'TYPE_NON_AUTORISE') {
                    logger.warn('Upload refusé : ' + err.message + ' ' + req.originalUrl);
                    return res.sendStatus(415);
                }
                if (err instanceof multer.MulterError) {
                    logger.warn('Upload refusé : ' + err.code + ' ' + req.originalUrl);
                    return res.sendStatus(400);
                }
                // Envoi interrompu par le navigateur : la connexion est fermée, rien à répondre
                if (req.socket && req.socket.destroyed) {
                    logger.warn('Upload interrompu par le client ' + req.originalUrl);
                    return;
                }
                logger.error(err);
                return res.sendStatus(500);
            }
            if (!req.file) {
                logger.warn('Upload sans fichier ' + req.originalUrl);
                return res.sendStatus(400);
            }
            next();
        });
    };
};

// Exécute "enregistrer()" (écriture en base) ; en cas d'échec le fichier reçu est supprimé pour ne pas laisser d'orphelin
const enregistrerOuSupprimer = async (file, enregistrer) => {
    try {
        return await enregistrer();
    } catch (error) {
        await discardUploadedFile(file);
        throw error;
    }
};

module.exports = {
    DOCUMENT_EXTENSIONS,
    getExtension,
    documentUpload,
    discardUploadedFile,
    enregistrerOuSupprimer,
};
