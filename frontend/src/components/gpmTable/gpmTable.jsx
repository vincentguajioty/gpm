import { useMemo } from 'react';
import { Row, Col } from 'react-bootstrap';
import AdvanceTable from './AdvanceTable';
import AdvanceTableSearchBox from './AdvanceTableSearchBox';
import AdvanceTableFooter from './AdvanceTableFooter';
import useTableauGPM from './useTableauGPM';
import { TableauContext } from './contexteTableau';

/**
 * Tableau standard de GPM : recherche globale, tri par colonne (croissant, décroissant, aucun), pagination
 * (`TABLEAUX_LIGNES_DEFAUT` lignes par page, choix parmi `TABLEAUX_LIGNES_OPTIONS`, « Voir tout / Voir moins »).
 *
 * @param {object} props
 * @param {Array<object>} props.columns Colonnes au format TanStack Table (`accessorKey`, `header`, `cell`) ;
 *        une colonne `{ isHidden: true }` n'est pas affichée.
 * @param {Array<object>} props.data Lignes à afficher.
 * @param {React.ReactNode} [props.topButton] Bouton affiché au-dessus du tableau, à gauche (ex. « Ajouter »).
 * @param {boolean} [props.topButtonShow=false] Affiche `topButton` (ex. selon une habilitation).
 */
const GPMtable = ({ columns, data, topButton, topButtonShow = false }) => {
    const perPage = Number(window.__ENV__.TABLEAUX_LIGNES_DEFAUT);
    const colonnes = useMemo(
        () => columns.filter((colonne) => colonne.isHidden !== true),
        [columns],
    );
    // Le tableau est rendu directement (et non par un composant défini ici) : un composant recréé à chaque rendu
    // remettrait à zéro la recherche, le tri et la pagination dès que la page parente se met à jour
    const table = useTableauGPM({ columns: colonnes, data, perPage });

    return (
        <TableauContext value={table}>
            <Row className="flex-end-center mb-3">
                <Col
                    xs="auto"
                    sm={6}
                    lg={8}
                >
                    {topButtonShow == true ? <>{topButton}</> : null}
                </Col>
                <Col
                    xs="auto"
                    sm={6}
                    lg={4}
                >
                    <AdvanceTableSearchBox />
                </Col>
            </Row>
            <AdvanceTable
                headerClassName="bg-200 text-900 text-nowrap align-middle"
                rowClassName="align-middle white-space-nowrap"
                tableProps={{
                    bordered: true,
                    striped: true,
                    className: 'fs--1 mb-0 overflow-hidden',
                }}
            />
            <div className="mt-3">
                <AdvanceTableFooter
                    rowCount={data.length}
                    perPage={perPage}
                    viewAllBtn={true}
                    rowInfo={true}
                    rowsPerPageSelection={true}
                    navButtons={true}
                />
            </div>
        </TableauContext>
    );
};

export default GPMtable;
