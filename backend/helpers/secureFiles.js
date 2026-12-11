const path = require('path');
const logger = require('../winstonLogger');

// Racine du backend (les dossiers temp/ et uploads/ sont relatifs à celle-ci)
const BACKEND_ROOT = path.resolve(__dirname, '..');

// Un nom de fichier stocké est toujours "plat" : pas de séparateur, pas de remontée, pas d'octet nul
const isSafeFileName = (fileName) => {
    return (
        typeof fileName === 'string' &&
        fileName.length > 0 &&
        fileName.length <= 255 &&
        !fileName.includes('/') &&
        !fileName.includes('\\') &&
        !fileName.includes('\0') &&
        !fileName.startsWith('.')
    );
};

// Chemin absolu d'un fichier dans un sous-dossier fixe du backend, ou null si le nom est refusé
const resolveSecurePath = (subDir, fileName) => {
    if (!isSafeFileName(fileName)) {
        return null;
    }

    const baseDir = path.resolve(BACKEND_ROOT, subDir);
    const fullPath = path.resolve(baseDir, fileName);

    // Double contrôle : le chemin final doit rester strictement dans le dossier de base
    if (!fullPath.startsWith(baseDir + path.sep)) {
        return null;
    }

    return fullPath;
};

const journaliserRefus = (req, subDir, fileName) => {
    logger.warn(
        'Demande de fichier refusée (nom invalide) dans ' +
            subDir +
            ' : ' +
            (typeof fileName === 'string' ? fileName.slice(0, 255) : typeof fileName),
        {
            idPersonne: req.idPersonne,
            identifiant: req.verifyJWTandProfile ? req.verifyJWTandProfile.identifiant : undefined,
        },
    );
};

// Envoie un fichier en garantissant qu'il se trouve dans le dossier attendu
const sendSecureFile = (req, res, subDir, fileName) => {
    const fullPath = resolveSecurePath(subDir, fileName);

    if (fullPath === null) {
        journaliserRefus(req, subDir, fileName);
        return res.sendStatus(400);
    }

    res.sendFile(fullPath, { dotfiles: 'deny' }, (err) => {
        if (err && !res.headersSent) {
            logger.warn('Fichier introuvable ou illisible : ' + subDir + '/' + fileName);
            res.sendStatus(404);
        }
    });
};

// Supprime un fichier stocké (nom lu en base) sans jamais sortir du dossier attendu
const unlinkSecureFile = (subDir, fileName) => {
    const fs = require('fs');
    const fullPath = resolveSecurePath(subDir, fileName);
    if (fullPath === null) {
        logger.warn('Suppression de fichier refusée (nom invalide) dans ' + subDir);
        return;
    }
    fs.unlink(fullPath, (err) => {
        if (err && err.code !== 'ENOENT') {
            logger.error(err);
        }
    });
};

module.exports = {
    BACKEND_ROOT,
    isSafeFileName,
    resolveSecurePath,
    journaliserRefus,
    sendSecureFile,
    unlinkSecureFile,
};
