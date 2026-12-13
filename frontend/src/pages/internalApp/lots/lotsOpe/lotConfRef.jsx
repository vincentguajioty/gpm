import { Alert } from 'react-bootstrap';
import SoftBadge from 'components/common/SoftBadge';
import dayjs from 'helpers/dates';

import GPMtable from 'components/gpmTable/gpmTable';

/**
 * Conformité du lot à son référentiel : pour chaque matériel attendu, quantité présente et péremption comparées à
 * l'attendu (colonnes : matériel, stérilité, quantité requise, quantité présente, péremption, analyse).
 *
 * @param {object} props
 * @param {Array<object>} props.analyseRef Analyse calculée par le backend, une ligne par matériel du référentiel.
 */
const LotConformiteReferentiel = ({ analyseRef }) => {
    const analyseOneItem = (item) => {
        let analyse = [];

        if (item.qttLot < item.quantiteReferentiel) {
            analyse.push({
                bg: 'danger',
                text: 'Quantité',
            });
        }

        if (
            item.sterilite == true &&
            (item.peremptionLot == null || new Date(item.peremptionLot) < new Date())
        ) {
            analyse.push({
                bg: 'danger',
                text: 'Péremption',
            });
        }

        return analyse;
    };

    const colonnes = [
        {
            accessorKey: 'libelleMateriel',
            header: 'Matériel',
        },
        {
            accessorKey: 'sterilite',
            header: 'Stérilité',
            cell: ({ getValue }) => {
                const value = getValue();
                return value == true ? 'Stérile' : 'Non-stérile';
            },
        },
        {
            accessorKey: 'quantiteReferentiel',
            header: 'Quantité requise',
        },
        {
            accessorKey: 'qttLot',
            header: 'Quantité présente',
        },
        {
            accessorKey: 'peremptionLot',
            header: 'Péremption',
            cell: ({ getValue }) => {
                const value = getValue();
                return value != null ? dayjs(value).format('DD/MM/YYYY') : null;
            },
        },
        {
            accessorKey: 'analyse',
            header: 'Analyse',
            cell: ({ row }) => {
                let analyse = analyseOneItem(row.original);
                return analyse.length == 0 ? (
                    <SoftBadge bg="success">OK</SoftBadge>
                ) : (
                    analyse.map((alerte) => {
                        return (
                            <SoftBadge
                                key={alerte.text}
                                bg={alerte.bg}
                                className="me-1"
                            >
                                {alerte.text}
                            </SoftBadge>
                        );
                    })
                );
            },
        },
    ];

    // Nombre d'alertes du lot, calculé à partir de l'analyse (avant : état recopié dans deux effets)
    let nbAlerte = 0;
    for (const item of analyseRef) {
        nbAlerte += analyseOneItem(item).length;
    }

    return (
        <GPMtable
            columns={colonnes}
            data={analyseRef}
            topButtonShow={true}
            topButton={
                <Alert variant={nbAlerte > 0 ? 'danger' : 'success'}>
                    {nbAlerte > 0
                        ? nbAlerte + ' erreurs détectées - Lot non-conforme'
                        : 'Aucune alerte détectée'}
                </Alert>
            }
        />
    );
};

export default LotConformiteReferentiel;
