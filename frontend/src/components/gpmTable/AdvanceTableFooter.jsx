import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import classNames from 'classnames';
import { useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import Flex from 'components/common/Flex';
import IconButton from 'components/common/IconButton';
import { useTableauContext } from './contexteTableau';

/**
 * Pied du tableau GPM : lignes affichées (« 1 à 50 sur 120 »), « Voir tout / Voir moins », choix du nombre de
 * lignes par page, page précédente / suivante. Lit le tableau dans le `TableauContext` ; utilisé par {@link GPMtable}.
 *
 * @param {object} props
 * @param {number} props.rowCount Nombre total de lignes (avant recherche).
 * @param {number} props.perPage Lignes par page au départ, rétabli par « Voir moins ».
 * @param {boolean} [props.viewAllBtn] Affiche « Voir tout / Voir moins » (avec `rowInfo`).
 * @param {boolean} [props.rowInfo] Affiche les lignes affichées sur le total.
 * @param {boolean} [props.rowsPerPageSelection] Affiche le choix du nombre de lignes par page.
 * @param {boolean} [props.navButtons] Affiche les boutons page précédente / suivante.
 * @param {number[]} [props.rowsPerPageOptions] Choix proposés (défaut : `TABLEAUX_LIGNES_OPTIONS` de `env.js`).
 * @param {string} [props.className] Classes du pied.
 */
const AdvanceTableFooter = ({
    rowCount,
    perPage,
    viewAllBtn,
    rowInfo,
    rowsPerPageSelection,
    navButtons,
    rowsPerPageOptions = window.__ENV__.TABLEAUX_LIGNES_OPTIONS,
    className,
}) => {
    const table = useTableauContext();
    const { pageIndex, pageSize } = table.state.pagination;
    const lignesPage = table.getRowModel().rows.length;
    const [isAllVisible, setIsAllVisible] = useState(false);
    return (
        <Flex className={classNames(className, 'align-items-center justify-content-between')}>
            <Flex
                alignItems="center"
                className="fs--1"
            >
                {rowInfo && (
                    <p className="mb-0">
                        <span className="d-none d-sm-inline-block me-2">
                            {pageSize * pageIndex + 1} à {pageSize * pageIndex + lignesPage} sur{' '}
                            {rowCount}
                        </span>
                        {viewAllBtn && (
                            <>
                                <span className="d-none d-sm-inline-block me-2">&mdash;</span>
                                <Button
                                    variant="link"
                                    size="sm"
                                    className="py-2 px-0 fw-semi-bold"
                                    onClick={() => {
                                        setIsAllVisible(!isAllVisible);
                                        // « Voir moins » revient au nombre de lignes par défaut (TABLEAUX_LIGNES_DEFAUT)
                                        table.setPageSize(
                                            isAllVisible ? perPage : Math.max(rowCount, 1),
                                        );
                                    }}
                                >
                                    Voir {isAllVisible ? 'moins' : 'tout'}
                                    <FontAwesomeIcon
                                        icon="chevron-right"
                                        className="ms-1 fs--2"
                                    />
                                </Button>
                            </>
                        )}
                    </p>
                )}
                {rowsPerPageSelection && (
                    <>
                        <p className="mb-0 mx-2">Lignes par pages:</p>
                        <Form.Select
                            size="sm"
                            className="w-auto"
                            onChange={(e) => table.setPageSize(Number(e.target.value))}
                            defaultValue={pageSize}
                        >
                            {rowsPerPageOptions.map((value) => (
                                <option
                                    value={value}
                                    key={value}
                                >
                                    {value}
                                </option>
                            ))}
                        </Form.Select>
                    </>
                )}
            </Flex>
            {navButtons && (
                <Flex>
                    <IconButton
                        size="sm"
                        variant={table.getCanPreviousPage() ? 'primary' : 'light'}
                        // Sans effet hors des pages existantes, comme avec react-table 7
                        onClick={() => table.getCanPreviousPage() && table.previousPage()}
                        className={classNames({ disabled: !table.getCanPreviousPage() }, 'me-1')}
                        icon="chevron-left"
                    />
                    <IconButton
                        size="sm"
                        variant={table.getCanNextPage() ? 'primary' : 'light'}
                        className={classNames({ disabled: !table.getCanNextPage() })}
                        onClick={() => table.getCanNextPage() && table.nextPage()}
                        icon="chevron-right"
                    />
                </Flex>
            )}
        </Flex>
    );
};

export default AdvanceTableFooter;
