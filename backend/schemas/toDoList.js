// Schémas des entrées des routes de controllers/toDoList.js (types et application : helpers/validation.js)
const { z, id, texte, date, liste, objet, facultatif } = require('../helpers/validation');

exports.getOneTDL = z.object({
    idTache: id(),
});

exports.getTDLonePerson = z.object({
    idPersonne: facultatif(id()),
});

exports.addTDL = z.object({
    dateExecution: facultatif(date()),
    titre: facultatif(texte()),
    details: facultatif(texte()),
    idTDLpriorite: facultatif(id()),
    idExecutant: facultatif(id()),
});

exports.updateTDLAffectation = z.object({
    idTache: id(),
    idExecutant: facultatif(
        liste(
            objet({
                value: facultatif(id()),
            }),
        ),
    ),
});

exports.updateTDL = z.object({
    dateExecution: facultatif(date()),
    dateCloture: facultatif(date()),
    titre: facultatif(texte()),
    details: facultatif(texte()),
    idTDLpriorite: facultatif(id()),
    idTache: id(),
});

exports.completedTDL = z.object({
    idTache: id(),
});

exports.unCompletedTDL = z.object({
    idTache: id(),
});

exports.duplicateTDL = z.object({
    idTache: facultatif(id()),
});

exports.deleteTDL = z.object({
    idTache: id(),
});
