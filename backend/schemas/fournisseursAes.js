// Schémas des entrées des routes de controllers/fournisseursAes.js (types et application : helpers/validation.js)
const { z, id, texte, facultatif } = require('../helpers/validation');

exports.authenticateForAES = z.object({
    aesKey: facultatif(texte()),
});

exports.updateFournisseurAesData = z.object({
    aesFournisseur: facultatif(texte()),
    idFournisseur: id(),
});
