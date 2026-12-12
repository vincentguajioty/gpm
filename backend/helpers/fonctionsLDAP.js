// Annuaire LDAP, partie propre à GPM : profils des utilisateurs déduits de leurs groupes, synchronisation quotidienne.
// La connexion à l'annuaire (OpenLDAP / Synology LDAP Server ou Active Directory / Synology Directory Server, TLS) est
// dans helpers/annuaire.js, composant commun aux projets (fichier identique d'un projet à l'autre).
const db = require('../db');
const logger = require('../winstonLogger');
const sessions = require('./sessions');
const annuaire = require('./annuaire');

annuaire.configurerJournal(logger);

// Vérifie le couple identifiant / mot de passe auprès de l'annuaire (refus si mot de passe vide, identifiant invalide,
// identifiants faux ou annuaire inutilisable : la cause est alors journalisée)
const authentifier = (identifiant, motDePasse) => annuaire.authentifier(identifiant, motDePasse);

// Remplace les profils de l'utilisateur par ceux que lui donnent ses groupes (PROFILS.LDAP_BINDDN).
// Rend false (profils inchangés) si l'utilisateur n'est pas dans l'annuaire ; lève une erreur si l'annuaire ne peut
// pas être lu (profils inchangés également). Avant : profils supprimés AVANT la lecture de l'annuaire, donc
// utilisateur laissé sans profil en cas d'échec.
const updateProfilsFromAd = async (idPersonne) => {
    const userToHandle = await db.query(
        'SELECT idPersonne, identifiant FROM PERSONNE_REFERENTE WHERE idPersonne = :idPersonne;',
        {
            idPersonne: idPersonne,
        },
    );
    if (userToHandle.length !== 1 || !annuaire.identifiantValide(userToHandle[0].identifiant)) {
        logger.warn('updateProfilsFromAd - utilisateur introuvable ou identifiant invalide', {
            idPersonne: idPersonne,
        });
        return false;
    }
    const identifiant = userToHandle[0].identifiant;

    const groupes = await annuaire.groupesUtilisateur(identifiant);
    if (groupes === null) {
        // Profils laissés intacts : l'utilisateur n'est pas (ou plus) visible dans l'annuaire
        logger.warn(
            "updateProfilsFromAd - utilisateur non trouvé dans l'annuaire : " + identifiant,
        );
        return false;
    }

    const profilsListe = await db.query('SELECT * FROM PROFILS WHERE LDAP_BINDDN IS NOT NULL;');
    const profilsDonnes = profilsListe.filter((profil) =>
        groupes.some((groupe) => annuaire.groupeCorrespond(groupe, profil.LDAP_BINDDN)),
    );
    logger.debug(
        'updateProfilsFromAd - ' +
            identifiant +
            ' : ' +
            groupes.length +
            ' groupe(s), profil(s) ' +
            (profilsDonnes.map((p) => p.idProfil).join(', ') || 'aucun'),
    );

    // Les profils ne sont remplacés qu'une fois l'annuaire lu avec succès, en une transaction :
    // une connexion simultanée ne voit jamais l'utilisateur sans profil
    const connexion = await db.getConnection();
    try {
        await connexion.beginTransaction();
        await connexion.query('DELETE FROM PROFILS_PERSONNES WHERE idPersonne = :idPersonne', {
            idPersonne: idPersonne,
        });
        for (const profil of profilsDonnes) {
            await connexion.query(
                'INSERT INTO PROFILS_PERSONNES SET idPersonne = :idPersonne, idProfil = :idProfil',
                {
                    idPersonne: idPersonne,
                    idProfil: profil.idProfil,
                },
            );
        }
        await connexion.commit();
    } catch (error) {
        await connexion.rollback();
        throw error;
    } finally {
        connexion.release();
    }
    return true;
};

// Tâche quotidienne : profils de tous les comptes de l'annuaire. Un échec (annuaire illisible, compte absent) ne
// touche que le compte concerné, dont les profils restent inchangés ; rien n'est fait si l'annuaire est désactivé
// (avant : tentative de connexion chaque nuit même avec LDAP_ENABLED=0).
const updateAllUsersFromAD = async () => {
    if (process.env.LDAP_ENABLED != '1') {
        logger.debug("Synchronisation de l'annuaire : LDAP désactivé, rien à faire");
        return;
    }
    try {
        const allPersonnes = await db.query(
            'SELECT idPersonne, identifiant FROM PERSONNE_REFERENTE WHERE isActiveDirectory = 1 AND cnil_anonyme = 0;',
        );
        let reussites = 0;
        for (const personne of allPersonnes) {
            try {
                if (await updateProfilsFromAd(personne.idPersonne)) {
                    reussites++;
                    logger.debug(
                        "Synchronisation de l'annuaire réussie pour l'utilisateur " +
                            personne.idPersonne,
                    );
                } else {
                    logger.warn(
                        "Synchronisation de l'annuaire : utilisateur " +
                            personne.idPersonne +
                            ' non trouvé, profils inchangés',
                    );
                }
            } catch (error) {
                logger.error(
                    "Synchronisation de l'annuaire impossible pour l'utilisateur " +
                        personne.idPersonne +
                        ', profils inchangés : ' +
                        error.message,
                );
            }
        }
        logger.info(
            "Synchronisation de l'annuaire : " +
                reussites +
                ' compte(s) sur ' +
                allPersonnes.length +
                ' mis à jour',
        );
    } catch (error) {
        logger.error(error);
    }
};

// Utilisateurs sans droit de connexion : leurs sessions sont fermées. Un compte sans aucun profil (connexion_connexion
// NULL dans la vue) est compris (avant : seuls les comptes dont les profils refusaient explicitement la connexion).
const killTokensForNoProfils = async () => {
    try {
        const utilisateursToBeKilled = await db.query(`
            SELECT
                pr.idPersonne
            FROM
                PERSONNE_REFERENTE pr
                LEFT OUTER JOIN VIEW_HABILITATIONS vh ON pr.idPersonne = vh.idPersonne
            WHERE
                COALESCE(vh.connexion_connexion, 0) = 0
        `);
        for (const user of utilisateursToBeKilled) {
            await sessions.revoquerSessionsUtilisateur(user.idPersonne);
        }
    } catch (error) {
        logger.error(error);
    }
};

module.exports = {
    authentifier,
    updateProfilsFromAd,
    updateAllUsersFromAD,
    killTokensForNoProfils,
};
