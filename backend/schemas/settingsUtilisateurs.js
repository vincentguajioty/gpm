// Schémas des entrées des routes de controllers/settingsUtilisateurs.js (types et application : helpers/validation.js)
const { z, id, entier, texte, liste, objet, facultatif } = require('../helpers/validation');

exports.getOneUser = z.object({
    idPersonne: id(),
});

exports.getProfilsOneUser = z.object({
    idPersonne: facultatif(id()),
});

exports.enableMfa = z.object({
    confirmation: facultatif(texte()),
});

exports.disableMfa = z.object({
    idPersonne: id(),
});

exports.updateMonCompte = z.object({
    idPersonne: id(),
    data: facultatif(
        objet({
            nomPersonne: facultatif(texte(100)),
            prenomPersonne: facultatif(texte(100)),
            mailPersonne: facultatif(texte(100)),
            telPersonne: facultatif(texte(100)),
            fonction: facultatif(texte(100)),
            notif_lots_manquants: facultatif(entier()),
            notif_lots_peremptions: facultatif(entier()),
            notif_lots_inventaires: facultatif(entier()),
            notif_lots_conformites: facultatif(entier()),
            notif_reserves_manquants: facultatif(entier()),
            notif_reserves_peremptions: facultatif(entier()),
            notif_reserves_inventaires: facultatif(entier()),
            notif_vehicules_desinfections: facultatif(entier()),
            notif_vehicules_health: facultatif(entier()),
            notif_tenues_stock: facultatif(entier()),
            notif_tenues_retours: facultatif(entier()),
            notif_benevoles_lots: facultatif(entier()),
            notif_benevoles_vehicules: facultatif(entier()),
            notif_benevoles_vhf: facultatif(entier()),
            notif_benevoles_tenues: facultatif(entier()),
            notif_consommations_lots: facultatif(entier()),
            conf_indicateur1Accueil: facultatif(entier()),
            conf_indicateur2Accueil: facultatif(entier()),
            conf_indicateur3Accueil: facultatif(entier()),
            conf_indicateur4Accueil: facultatif(entier()),
            conf_indicateur5Accueil: facultatif(entier()),
            conf_indicateur6Accueil: facultatif(entier()),
            conf_indicateur9Accueil: facultatif(entier()),
            conf_indicateur10Accueil: facultatif(entier()),
            conf_indicateur11Accueil: facultatif(entier()),
            conf_indicateur12Accueil: facultatif(entier()),
            abonnementsNotificationsJournalieres: facultatif(
                liste(
                    objet({
                        value: facultatif(id()),
                    }),
                ),
            ),
        }),
    ),
});

exports.addUser = z.object({
    identifiant: facultatif(texte(100)),
});

exports.unlinkAD = z.object({
    idPersonne: id(),
});

exports.linkAD = z.object({
    idPersonne: id(),
});

exports.updateProfils = z.object({
    idPersonne: id(),
    profils: facultatif(
        liste(
            objet({
                value: facultatif(id()),
            }),
        ),
    ),
});

exports.anonymiserUser = z.object({
    idPersonne: facultatif(id()),
});

exports.deleteUser = z.object({
    idPersonne: id(),
});
