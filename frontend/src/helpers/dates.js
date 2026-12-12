/**
 * @file Point d'entrée unique pour la manipulation des dates (dayjs, qui remplace moment en phase 5). Tous les fichiers
 * importent dayjs depuis ce module : `import dayjs from 'helpers/dates';`
 *
 * Réglé pour donner exactement les résultats de moment (version d'avant la phase 5) :
 * - une date calendaire impossible reçue en texte (« 0000-00-00 », « 2026-02-30 »…) est invalide, comme avec moment ;
 *   dayjs seul la ferait déborder sur une date voisine (« 0000-00-00 » → 30/11/1899) ;
 * - une date invalide s'affiche « Invalid date » (texte de moment ; dayjs écrirait « Invalid Date »).
 * Les formats restent en anglais (aucune locale), comme moment l'était dans GPM.
 */
import dayjsBase from 'dayjs';
import updateLocale from 'dayjs/plugin/updateLocale.js';

dayjsBase.extend(updateLocale);
dayjsBase.updateLocale('en', { invalidDate: 'Invalid date' });

// Date en tête d'un texte ISO ou MariaDB (« AAAA-MM-JJ », suivie ou non de l'heure)
const DATE_TEXTE = /^(\d{4})-(\d{2})-(\d{2})/;

const dateImpossible = (valeur) => {
    const morceaux = typeof valeur === 'string' && DATE_TEXTE.exec(valeur);
    if (!morceaux) return false;
    const [annee, mois, jour] = morceaux.slice(1).map(Number);
    // Jour 0 du mois suivant : dernier jour du mois (années bissextiles comprises)
    return (
        mois < 1 || mois > 12 || jour < 1 || jour > new Date(Date.UTC(annee, mois, 0)).getUTCDate()
    );
};

/**
 * dayjs, avec les dates impossibles rendues invalides (voir l'en-tête du fichier).
 *
 * @param {*} [valeur] Date (texte, objet Date, nombre, dayjs) ; sans valeur : maintenant.
 * @param {...*} suite Arguments suivants de dayjs (format d'analyse…).
 * @returns {import('dayjs').Dayjs}
 */
const dayjs = (valeur, ...suite) =>
    dateImpossible(valeur) ? dayjsBase(NaN) : dayjsBase(valeur, ...suite);
Object.assign(dayjs, dayjsBase);

export default dayjs;
