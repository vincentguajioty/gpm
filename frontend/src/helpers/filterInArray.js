/**
 * Objets dont au moins un élément d'une sous-liste a une propriété égale à une valeur (comparaison `==` : `'12'`
 * et `12` sont égaux).
 *
 * @param {Array<object>} array Objets à filtrer.
 * @param {string} subArray Nom de la sous-liste dans chaque objet.
 * @param {string} prop Propriété comparée dans les éléments de la sous-liste.
 * @param {*} value Valeur cherchée.
 * @returns {Array<object>} Objets retenus, dans leur ordre.
 *
 * @example
 * // Inventaire par scan : sac qui contient l'emplacement scanné (scanVolee)
 * const enCours = filterArrayInArray(arborescenceSacs, 'emplacements', 'idEmplacement', id);
 */
const filterArrayInArray = (array, subArray, prop, value) => {
    let filtered = [];
    for (const obj of array) {
        let toBeKept = false;

        for (const subObj of obj[subArray]) {
            subObj[prop] == value ? (toBeKept = true) : null;
        }

        toBeKept ? filtered.push(obj) : null;
    }
    return filtered;
};

export default filterArrayInArray;
