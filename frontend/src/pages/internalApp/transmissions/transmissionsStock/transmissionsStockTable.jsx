import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';
import SoftBadge from 'components/common/SoftBadge';
import GPMtable from 'components/gpmTable/gpmTable';

import dayjs from 'helpers/dates';

import { nl2br } from 'helpers/nl2br';

import { Axios } from 'helpers/axios';
import HabilitationService from 'services/habilitationsService';

import TransmissionsStockForm from './transmissionsStockForm';
import TransmissionsStockDeleteModal from './transmissionsStockDeleteModal';

/**
 * Tableau du stock des transmissions (`vhf/getAllVhfStock`) : quantité, péremption, remarques ; ajout et modification
 * ({@link TransmissionsStockForm}), suppression ({@link TransmissionsStockDeleteModal}).
 *
 * @param {object} props
 * @param {boolean} [props.display…=true] Affichage de chaque colonne : matériel, quantité, péremption, remarques,
 *        actions.
 * @param {boolean} [props.hideAddButton=false] Sans bouton d'ajout.
 */
const TransmissionsStockTable = ({
    displayLibelleMateriel = true,
    displayQuantite = true,
    displayPeremption = true,
    displayRemarques = true,
    displayActions = true,
    hideAddButton = false,
}) => {
    const [readyToDisplay, setReadyToDisplay] = useState(false);
    const [materiels, setMateriels] = useState([]);

    const initPage = useCallback(async (estActif = () => true) => {
        try {
            const getData = await Axios.get('/vhf/getAllVhfStock');
            if (!estActif()) {
                return;
            }
            setMateriels(getData.data);

            setReadyToDisplay(true);
        } catch (error) {
            console.log(error);
        }
    }, []);

    const { recharger } = useChargement(initPage);
    const rechargerPage = () => {
        setReadyToDisplay(false);
        recharger();
    };

    const colonnes = [
        {
            accessorKey: 'libelleMateriel',
            header: 'Libellé',
            isHidden: !displayLibelleMateriel,
        },
        {
            accessorKey: 'quantiteVhfStock',
            header: 'Quantité',
            isHidden: !displayQuantite,
            cell: ({ row }) => {
                return row.original.quantiteVhfStock < row.original.quantiteAlerteVhfStock ? (
                    <SoftBadge bg="danger">{row.original.quantiteVhfStock}</SoftBadge>
                ) : row.original.quantiteVhfStock == row.original.quantiteAlerteVhfStock ? (
                    <SoftBadge bg="warning">{row.original.quantiteVhfStock}</SoftBadge>
                ) : (
                    <SoftBadge bg="success">{row.original.quantiteVhfStock}</SoftBadge>
                );
            },
        },
        {
            accessorKey: 'peremptionVhfStock',
            header: 'Péremption',
            isHidden: !displayPeremption,
            cell: ({ row }) => {
                return row.original.peremptionVhfStock != null ? (
                    new Date(row.original.peremptionVhfStock) < new Date() ? (
                        <SoftBadge bg="danger">
                            {dayjs(row.original.peremptionVhfStock).format('DD/MM/YYYY')}
                        </SoftBadge>
                    ) : new Date(row.original.peremptionNotificationVhfStock) < new Date() ? (
                        <SoftBadge bg="warning">
                            {dayjs(row.original.peremptionVhfStock).format('DD/MM/YYYY')}
                        </SoftBadge>
                    ) : (
                        <SoftBadge bg="success">
                            {dayjs(row.original.peremptionVhfStock).format('DD/MM/YYYY')}
                        </SoftBadge>
                    )
                ) : null;
            },
        },
        {
            accessorKey: 'commentairesVhfStock',
            header: 'Remarques',
            isHidden: !displayRemarques,
            cell: ({ getValue }) => {
                const value = getValue();
                return nl2br(value);
            },
        },
        {
            accessorKey: 'actions',
            header: 'Actions',
            isHidden: !displayActions,
            cell: ({ row }) => {
                return (
                    <>
                        {HabilitationService.habilitations['vhf_equipement_modification'] ? (
                            <TransmissionsStockForm
                                idVhfStock={row.original.idVhfStock}
                                element={row.original}
                                recharger={rechargerPage}
                            />
                        ) : null}
                        {HabilitationService.habilitations['vhf_equipement_suppression'] ? (
                            <TransmissionsStockDeleteModal
                                idVhfStock={row.original.idVhfStock}
                                recharger={rechargerPage}
                            />
                        ) : null}
                    </>
                );
            },
        },
    ];

    return (
        <>
            {readyToDisplay ? (
                <GPMtable
                    columns={colonnes}
                    data={materiels}
                    topButtonShow={!hideAddButton}
                    topButton={
                        HabilitationService.habilitations['vhf_equipement_ajout'] ? (
                            <TransmissionsStockForm recharger={rechargerPage} />
                        ) : null
                    }
                />
            ) : (
                <LoaderInfiniteLoop />
            )}
        </>
    );
};

export default TransmissionsStockTable;
