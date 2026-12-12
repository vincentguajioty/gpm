import {
    columnFilteringFeature,
    createFilteredRowModel,
    createPaginatedRowModel,
    createSortedRowModel,
    globalFilteringFeature,
    rowPaginationFeature,
    rowSortingFeature,
    sortFn_alphanumericCaseSensitive,
    tableFeatures,
    useTable,
} from '@tanstack/react-table';

// Fonctionnalités TanStack Table v9 utilisées par les tableaux GPM (déclarées une fois, hors rendu) : recherche
// globale (qui s'appuie sur le filtrage par colonne), tri et pagination, avec leurs modèles de lignes dans l'ordre
// filtrage → tri → pagination
const fonctionnalites = tableFeatures({
    columnFilteringFeature,
    globalFilteringFeature,
    rowSortingFeature,
    rowPaginationFeature,
    filteredRowModel: createFilteredRowModel(),
    sortedRowModel: createSortedRowModel(),
    paginatedRowModel: createPaginatedRowModel(),
    sortFns: {
        // Tri alphanumérique sensible à la casse ; à valeurs égales, ordre d'origine des lignes. Le sens décroissant
        // inverse le résultat entier, départage compris : les lignes à égalité s'inversent aussi, comme avec react-table 7
        // (TanStack garderait leur ordre d'origine)
        alphanumericV7: (rowA, rowB, columnId) =>
            sortFn_alphanumericCaseSensitive(rowA, rowB, columnId) || rowA.index - rowB.index,
    },
});

// Recherche globale, comme react-table 7 (filtre « text ») : une ligne est gardée si la valeur d'au moins une colonne,
// convertie en texte, contient la saisie, sans tenir compte de la casse
const rechercheTexte = (row, columnId, saisie) =>
    String(row.getValue(columnId)).toLowerCase().includes(String(saisie).toLowerCase());

/**
 * Instance TanStack Table v9 triée, filtrée et paginée, réglée pour se comporter comme react-table 7 (version d'avant
 * la phase 5), comme le tableau de Neptune :
 * - tri alphanumérique sensible à la casse pour toutes les colonnes, croissant au premier clic, puis décroissant,
 *   puis aucun ; en décroissant, les lignes à égalité sont aussi inversées ;
 * - recherche globale sur toutes les colonnes ayant une valeur, quel que soit son type ;
 * - valeur d'une colonne sans `cell` rendue telle quelle ;
 * - retour à la première page quand les données, la recherche ou le tri changent.
 * Utilisé par {@link GPMtable} ; les éléments du tableau la lisent par `useTableauContext()`.
 *
 * @param {object} options
 * @param {Array<object>} options.columns Colonnes TanStack (déjà filtrées des colonnes cachées).
 * @param {Array<object>} options.data Lignes.
 * @param {number} options.perPage Lignes par page au départ.
 * @returns {import('@tanstack/react-table').ReactTable<object>} Instance du tableau.
 */
const useTableauGPM = ({ columns, data, perPage }) =>
    useTable({
        features: fonctionnalites,
        columns,
        data,
        defaultColumn: {
            sortFn: 'alphanumericV7',
            // Valeurs absentes triées comme du texte vide (react-table 7), et non regroupées à part comme le fait TanStack
            sortUndefined: false,
            // Colonne sans `cell` : valeur rendue telle quelle (texte, nombre ou élément React), comme react-table 7 ;
            // TanStack la convertirait en texte (« [object Object] » pour un élément)
            cell: ({ getValue }) => getValue() ?? '',
        },
        sortDescFirst: false,
        globalFilterFn: rechercheTexte,
        getColumnCanGlobalFilter: () => true,
        initialState: { pagination: { pageIndex: 0, pageSize: perPage } },
    });

export default useTableauGPM;
