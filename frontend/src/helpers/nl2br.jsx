const RETOUR_LIGNE = /(\r\n|\r|\n)/g;

/**
 * Affiche un texte multiligne en remplaçant chaque retour à la ligne (`\r\n`, `\r` ou `\n`) par un `<br />`
 * (remplace la bibliothèque react-nl2br). Une valeur qui n'est pas une chaîne (`null`, `undefined`, nombre…) est
 * renvoyée telle quelle.
 *
 * @param {*} texte Texte à afficher.
 * @returns {React.ReactNode} Morceaux de texte et `<br />`, ou la valeur reçue.
 *
 * @example
 * <p>{nl2br(aquarium.notes)}</p>
 */
export const nl2br = (texte) => {
    if (typeof texte !== 'string') {
        return texte;
    }

    // Chaque <br /> a pour clé sa position dans le texte, qui l'identifie de façon stable
    const elements = [];
    let position = 0;
    for (const morceau of texte.split(RETOUR_LIGNE)) {
        elements.push(morceau.match(RETOUR_LIGNE) ? <br key={position} /> : morceau);
        position += morceau.length;
    }
    return elements;
};
