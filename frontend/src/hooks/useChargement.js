import { useCallback, useEffect, useState } from 'react';

/**
 * Chargement des données d'une page ou d'un composant, avec rechargement à la demande (repris de Neptune et suiviMSC).
 *
 * @param {(estActif: () => boolean) => Promise<void>} charger Fonction asynchrone mémorisée (`useCallback`). Elle est
 *        appelée au montage, puis à chaque changement de ses dépendances et à chaque appel de `recharger()`. Après
 *        chaque `await`, elle ne met l'état à jour que si `estActif()` est vrai : la réponse d'un chargement remplacé
 *        par un plus récent, ou arrivée après le départ de la page, est ignorée.
 * @param {number} [version] Facultatif : numéro tenu par un composant parent ; chaque changement relance le
 *        chargement, comme `recharger()` (rechargement de plusieurs composants frères après un enregistrement, sans
 *        les démonter).
 * @returns {{chargement: boolean, chargementInitial: boolean, recharger: () => void}}
 * - `chargement` : vrai tant que le chargement en cours n'est pas terminé. En cas d'erreur, il reste vrai (l'erreur
 *   est affichée par l'intercepteur axios et dans la console).
 * - `chargementInitial` : vrai tant qu'aucun chargement n'a abouti pour la fonction `charger` courante (ouverture,
 *   ou changement de ses dépendances : autre fiche…). Les rechargements ne le rendent pas vrai : à utiliser pour
 *   afficher le chargeur sans démonter la page (onglet actif, modales ouvertes…) à chaque `recharger()`.
 * - `recharger()` : relance le chargement (après un enregistrement…).
 *
 * @example
 * const charger = useCallback(async (estActif) => {
 *     const reponse = await Axios.post('lots/getOneLot', { idLot });
 *     if (estActif()) setLot(reponse.data);
 * }, [idLot]);
 * const { chargement, recharger } = useChargement(charger);
 */
const useChargement = (charger, version = 0) => {
    const [demande, setDemande] = useState(0);
    // Dernier chargement terminé, identifié par sa fonction, son numéro de demande et la version du parent
    const [termine, setTermine] = useState({ charger: null, demande: -1, version: -1 });

    useEffect(() => {
        let actif = true;
        charger(() => actif).then(
            () => {
                if (actif) {
                    setTermine({ charger, demande, version });
                }
            },
            (erreur) => console.error(erreur),
        );
        return () => {
            actif = false;
        };
    }, [charger, demande, version]);

    const recharger = useCallback(() => setDemande((d) => d + 1), []);

    const chargementInitial = termine.charger !== charger;
    return {
        chargement: chargementInitial || termine.demande !== demande || termine.version !== version,
        chargementInitial,
        recharger,
    };
};

export default useChargement;
