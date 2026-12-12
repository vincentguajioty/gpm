// Schémas des entrées des routes de controllers/messagesGeneraux.js (types et application : helpers/validation.js)
const { z, id, entier, texte, liste, objet, facultatif } = require('../helpers/validation');

exports.addMessage = z.object({
    corpsMessage: facultatif(texte()),
    idMessageType: facultatif(id()),
    isPublic: facultatif(entier()),
});

exports.updateMessage = z.object({
    corpsMessage: facultatif(texte()),
    idMessageType: facultatif(id()),
    isPublic: facultatif(entier()),
    idMessage: id(),
});

exports.deleteMessage = z.object({
    idMessage: id(),
});

exports.messageMail = z.object({
    data: facultatif(
        objet({
            idPersonne: facultatif(
                liste(
                    objet({
                        value: facultatif(id()),
                    }),
                ),
            ),
            idProfil: facultatif(
                liste(
                    objet({
                        value: facultatif(id()),
                    }),
                ),
            ),
            sujet: facultatif(texte()),
            message: facultatif(texte()),
        }),
    ),
});
