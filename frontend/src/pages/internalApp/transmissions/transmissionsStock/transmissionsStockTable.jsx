import { useState, useEffect } from 'react';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';
import SoftBadge from 'components/common/SoftBadge';
import GPMtable from 'components/gpmTable/gpmTable';

import dayjs from 'helpers/dates';

import { nl2br } from 'helpers/nl2br';

import { Axios } from 'helpers/axios';
import HabilitationService from 'services/habilitationsService';

import TransmissionsStockForm from './transmissionsStockForm';
import TransmissionsStockDeleteModal from './transmissionsStockDeleteModal';

const TransmissionsStockTable = ({
    displayLibelleMateriel = true,
    displayQuantite = true,
    displayPeremption = true,
    displayRemarques = true,
    displayActions = true,
    hideAddButton = false,
}) => {
    const [pageNeedsRefresh, setPageNeedsRefresh] = useState(false);

    const [readyToDisplay, setReadyToDisplay] = useState(false);
    const [materiels, setMateriels] = useState([]);

    const initPage = async () => {
        try {
            const getData = await Axios.get('/vhf/getAllVhfStock');
            setMateriels(getData.data);

            setReadyToDisplay(true);
        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        initPage();
    }, []);
    useEffect(() => {
        if (pageNeedsRefresh) {
            setPageNeedsRefresh(false);
            setReadyToDisplay(false);
            initPage();
        }
    }, [pageNeedsRefresh]);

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
                                setPageNeedsRefresh={setPageNeedsRefresh}
                            />
                        ) : null}
                        {HabilitationService.habilitations['vhf_equipement_suppression'] ? (
                            <TransmissionsStockDeleteModal
                                idVhfStock={row.original.idVhfStock}
                                setPageNeedsRefresh={setPageNeedsRefresh}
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
                            <TransmissionsStockForm setPageNeedsRefresh={setPageNeedsRefresh} />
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
