import { Table } from 'react-bootstrap';
import { flexRender } from '@tanstack/react-table';
import { useTableauContext } from './contexteTableau';

/**
 * Corps du tableau GPM : en-têtes cliquables pour le tri (indicateur `sort asc` / `sort desc` du thème) et lignes
 * de la page courante. Lit le tableau dans le `TableauContext` ; utilisé par {@link GPMtable}.
 *
 * @param {object} props
 * @param {string} [props.headerClassName] Classes de l'en-tête (`<thead>`).
 * @param {string} [props.bodyClassName] Classes du corps (`<tbody>`).
 * @param {string} [props.rowClassName] Classes de chaque ligne (`<tr>`).
 * @param {object} [props.tableProps] Props de la `<Table>` react-bootstrap (ex. `bordered`, `striped`, `className`).
 */
const AdvanceTable = ({ headerClassName, bodyClassName, rowClassName, tableProps }) => {
    const table = useTableauContext();

    return (
        <div className="table-responsive scrollbar">
            <Table {...tableProps}>
                <thead className={headerClassName}>
                    <tr>
                        {table.getFlatHeaders().map((header) => {
                            const colonne = header.column;
                            const triable = colonne.getCanSort();
                            const tri = colonne.getIsSorted();
                            return (
                                <th
                                    key={header.id}
                                    colSpan={header.colSpan}
                                    onClick={colonne.getToggleSortingHandler()}
                                    style={triable ? { cursor: 'pointer' } : undefined}
                                >
                                    {header.isPlaceholder
                                        ? null
                                        : flexRender(colonne.columnDef.header, header.getContext())}
                                    {triable ? (
                                        <span className={tri ? 'sort ' + tri : 'sort'} />
                                    ) : (
                                        ''
                                    )}
                                </th>
                            );
                        })}
                    </tr>
                </thead>
                <tbody className={bodyClassName}>
                    {table.getRowModel().rows.map((row) => (
                        <tr
                            key={row.id}
                            className={rowClassName}
                        >
                            {row.getAllCells().map((cell) => (
                                <td key={cell.id}>
                                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </Table>
        </div>
    );
};

export default AdvanceTable;
