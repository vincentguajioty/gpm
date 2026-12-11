// Diagnostic de la connexion à l'annuaire, avec la configuration du backend (.env) — sans afficher aucun secret.
// Indique le type d'annuaire, le chiffrement, le certificat présenté et sa vérification, le résultat du compte de
// service et, si un identifiant est donné, ses groupes et les profils GPM qu'ils lui donnent.
//
// Usage (dans le conteneur) : docker compose exec backoffice node outils/diagnosticLDAP.js [identifiant] [--exporter-ca <fichier.pem>]
//   --exporter-ca : enregistre le certificat de l'autorité racine présenté par l'annuaire ; à comparer avec celui
//   affiché par l'annuaire (empreinte SHA-256) AVANT de le désigner dans LDAP_TLS_CA_FILE.
require('dotenv').config({ quiet: true, path: require('path').join(__dirname, '..', '.env') });
const annuaire = require('../helpers/annuaire');

const args = process.argv.slice(2);
const iExport = args.indexOf('--exporter-ca');
const exporterCA = iExport >= 0 ? args[iExport + 1] : undefined;
const identifiant = args.find(
    (a, i) => !a.startsWith('--') && !(iExport >= 0 && i === iExport + 1),
);

// Ancienne règle (avant la phase LDAP) : le groupe CONTIENT la référence, casse comprise
const ancienneRegle = (groupe, reference) => String(groupe).includes(reference);

const afficher = (titre, objet) => {
    console.log('\n' + titre);
    for (const [cle, valeur] of Object.entries(objet))
        console.log('  ' + cle.padEnd(24) + ' ' + valeur);
};

(async () => {
    // Messages du composant (avertissements de configuration) affichés tels quels
    annuaire.configurerJournal({
        debug: () => {},
        info: () => {},
        warn: (m) => console.log('! ' + m),
        error: (m) => console.log('! ' + m),
    });
    if (process.env.LDAP_ENABLED != '1')
        console.log("! LDAP_ENABLED ne vaut pas 1 : le backend n'utilise pas l'annuaire");

    const rapport = await annuaire.diagnostiquer(identifiant, { exporterCA });
    if (rapport.configuration) afficher('Configuration', rapport.configuration);
    if (rapport.certificat) afficher("Certificat présenté par l'annuaire", rapport.certificat);
    console.log('\nÉtapes');
    for (const e of rapport.etapes)
        console.log('  ' + (e.ok ? 'OK ' : 'KO ') + e.nom.padEnd(22) + ' ' + e.detail);

    if (rapport.groupes) {
        console.log('\nGroupes de ' + identifiant);
        for (const g of rapport.groupes) console.log('  ' + g);
        // Profils de GPM : nouvelle règle (nom ou DN exact) comparée à l'ancienne (texte contenu)
        try {
            const db = require('../db');
            const profils = await db.query(
                'SELECT idProfil, libelleProfil, LDAP_BINDDN FROM PROFILS WHERE LDAP_BINDDN IS NOT NULL',
            );
            await db.end();
            console.log(
                '\nProfils (LDAP_BINDDN)                    ancienne règle   nouvelle règle',
            );
            for (const p of profils) {
                const avant = rapport.groupes.some((g) => ancienneRegle(g, p.LDAP_BINDDN));
                const apres = rapport.groupes.some((g) =>
                    annuaire.groupeCorrespond(g, p.LDAP_BINDDN),
                );
                console.log(
                    '  ' +
                        (p.libelleProfil + ' (' + p.LDAP_BINDDN + ')').padEnd(40) +
                        ' ' +
                        (avant ? 'donné' : '-').padEnd(16) +
                        ' ' +
                        (apres ? 'donné' : '-') +
                        (avant !== apres ? '   ← DIFFÉRENT' : ''),
                );
            }
        } catch (erreur) {
            console.log('\n! Profils non lus (base de données) : ' + erreur.message);
        }
    }
    process.exit(rapport.etapes.every((e) => e.ok) ? 0 : 1);
})();
