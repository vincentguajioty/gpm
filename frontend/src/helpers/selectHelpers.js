/**
 * Option d'une liste react-select à groupes dont la valeur est égale (`==`) à la valeur choisie : à passer en
 * `value` du `<Select>`, qui attend l'option entière et non sa valeur.
 *
 * @param {Array<{label: string, options: Array<{value: *, label: string}>}>} selectOpts Groupes d'options.
 * @param {*} selectedValue Valeur choisie (ex. identifiant enregistré).
 * @returns {{value: *, label: string}|null} Option trouvée, ou `null`.
 *
 * @example
 * // Commande : centre de coûts (step1InfosGenerales)
 * <Select options={centresCouts} value={findOptionForSelect(centresCouts, valeurs.idCentreDeCout)} … />
 */
function findOptionForSelect(selectOpts, selectedValue) {
    for (const optiongroup of selectOpts) {
        for (const option of optiongroup.options) {
            if (option.value == selectedValue) {
                return option;
            }
        }
    }
    return null;
}

export default findOptionForSelect;
