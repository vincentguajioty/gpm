import { createContext, use } from 'react';

/**
 * Instance TanStack Table partagée par les éléments d'un tableau GPM (corps, recherche, pied). Fournie par
 * {@link GPMtable} (`<TableauContext value={table}>`).
 */
export const TableauContext = createContext(null);

/**
 * Instance du tableau GPM englobant (à n'appeler que dans un élément placé dans un `TableauContext`).
 *
 * @returns {import('@tanstack/react-table').ReactTable<object>}
 */
export const useTableauContext = () => use(TableauContext);
