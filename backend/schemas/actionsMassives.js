// Schémas des entrées des routes de controllers/actionsMassives.js (types et application : helpers/validation.js)
const { z, texte, facultatif } = require('../helpers/validation');

exports.authenticateForAM = z.object({
    motDePasse: facultatif(texte()),
});
