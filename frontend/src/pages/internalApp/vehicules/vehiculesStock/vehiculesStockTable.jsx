import { useState, useEffect } from 'react';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';
import SoftBadge from 'components/common/SoftBadge';
import GPMtable from 'components/gpmTable/gpmTable';

import dayjs from 'helpers/dates';

import { nl2br } from 'helpers/nl2br';

import { Axios } from 'helpers/axios';
import HabilitationService from 'services/habilitationsService';

import VehiculesStockForm from './vehiculesStockForm';
import VehiculesStockDeleteModal from './vehiculesStockDeleteModal';

const VehiculesStockTable = ({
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
            const getData = await Axios.get('/vehicules/getAllVehiculesStock');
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
            accessorKey: 'quantiteVehiculesStock',
            header: 'Quantité',
            isHidden: !displayQuantite,
            cell: ({ row }) => {
                return row.original.quantiteVehiculesStock <
                    row.original.quantiteAlerteVehiculesStock ? (
                    <SoftBadge bg="danger">{row.original.quantiteVehiculesStock}</SoftBadge>
                ) : row.original.quantiteVehiculesStock ==
                  row.original.quantiteAlerteVehiculesStock ? (
                    <SoftBadge bg="warning">{row.original.quantiteVehiculesStock}</SoftBadge>
                ) : (
                    <SoftBadge bg="success">{row.original.quantiteVehiculesStock}</SoftBadge>
                );
            },
        },
        {
            accessorKey: 'peremptionVehiculesStock',
            header: 'Péremption',
            isHidden: !displayPeremption,
            cell: ({ row }) => {
                return row.original.peremptionVehiculesStock != null ? (
                    new Date(row.original.peremptionVehiculesStock) < new Date() ? (
                        <SoftBadge bg="danger">
                            {dayjs(row.original.peremptionVehiculesStock).format('DD/MM/YYYY')}
                        </SoftBadge>
                    ) : new Date(row.original.peremptionNotificationVehiculesStock) < new Date() ? (
                        <SoftBadge bg="warning">
                            {dayjs(row.original.peremptionVehiculesStock).format('DD/MM/YYYY')}
                        </SoftBadge>
                    ) : (
                        <SoftBadge bg="success">
                            {dayjs(row.original.peremptionVehiculesStock).format('DD/MM/YYYY')}
                        </SoftBadge>
                    )
                ) : null;
            },
        },
        {
            accessorKey: 'commentairesVehiculesStock',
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
                        {HabilitationService.habilitations['vehicules_modification'] ? (
                            <VehiculesStockForm
                                idVehiculesStock={row.original.idVehiculesStock}
                                element={row.original}
                                setPageNeedsRefresh={setPageNeedsRefresh}
                            />
                        ) : null}
                        {HabilitationService.habilitations['vehicules_suppression'] ? (
                            <VehiculesStockDeleteModal
                                idVehiculesStock={row.original.idVehiculesStock}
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
                        HabilitationService.habilitations['vehicules_ajout'] ? (
                            <VehiculesStockForm setPageNeedsRefresh={setPageNeedsRefresh} />
                        ) : null
                    }
                />
            ) : (
                <LoaderInfiniteLoop />
            )}
        </>
    );
};

export default VehiculesStockTable;
