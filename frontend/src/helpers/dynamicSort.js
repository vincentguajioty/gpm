/**
 * Fonction de comparaison pour `Array.prototype.sort`, sur une propriété des objets ; préfixe `-` : ordre
 * décroissant. Compare avec `<` et `>` : ordre numérique pour des nombres, ordre des codes de caractères pour du texte
 * (majuscules avant minuscules, sans tenir compte des accents).
 *
 * @param {string} property Nom de la propriété, précédé de `-` pour l'ordre décroissant.
 * @returns {(a: object, b: object) => number}
 *
 * @example
 * // Consommables les plus utilisés en premier (ajouterConsommable)
 * catalogue.sort(dynamicSort('-frequenceRapportConso'));
 */
function dynamicSort(property) {
    var sortOrder = 1;
    if (property[0] === '-') {
        sortOrder = -1;
        property = property.substr(1);
    }
    return function (a, b) {
        /* next line works with strings and numbers,
         * and you may want to customize it to your needs
         */
        var result = a[property] < b[property] ? -1 : a[property] > b[property] ? 1 : 0;
        return result * sortOrder;
    };
}

export default dynamicSort;
