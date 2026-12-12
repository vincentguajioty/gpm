import { useState, useEffect } from 'react';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';
import SoftBadge from 'components/common/SoftBadge';
import GPMtable from 'components/gpmTable/gpmTable';
import dayjs from 'helpers/dates';

import { nl2br } from 'helpers/nl2br';

import { Axios } from 'helpers/axios';
import HabilitationService from 'services/habilitationsService';

import ReservesMaterielsForm from './materielsForm';
import ReservesMaterielsDeleteModal from './materielsDeleteModal';

const ReservesMaterielsTable = ({
    displayLibelleMateriel = true,
    displayLibelleConteneur = true,
    displayQuantiteReserve = true,
    displayPeremptionReserve = true,
    displayRemarques = true,
    displayActions = true,
    filterIdConteneur = null,
}) => {
    const [pageNeedsRefresh, setPageNeedsRefresh] = useState(false);

    const [readyToDisplay, setReadyToDisplay] = useState(false);
    const [materiels, setMateriels] = useState([]);

    const initPage = async () => {
        try {
            const getData = await Axios.post('/reserves/getReservesMateriels', {
                filterIdConteneur: filterIdConteneur,
            });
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
            initPage();
        }
    }, [pageNeedsRefresh]);

    const colonnes = [
        {
            accessorKey: 'libelleMateriel',
            header: 'Libellé',
            isHidden: !displayLibelleMateriel,
            cell: ({ row, getValue }) => {
                const value = getValue();
                return (
                    <>
                        {value}
                        {row.original.numeroSerie ? (
                            <>
                                <br />
                                <SoftBadge className="mt-1">
                                    SN: {row.original.numeroSerie}
                                </SoftBadge>
                            </>
                        ) : null}
                    </>
                );
            },
        },
        {
            accessorKey: 'libelleConteneur',
            header: 'Conteneur',
            isHidden: !displayLibelleConteneur,
        },
        {
            accessorKey: 'quantiteReserve',
            header: 'Quantité',
            isHidden: !displayQuantiteReserve,
            cell: ({ row }) => {
                return row.original.quantiteReserve < row.original.quantiteAlerteReserve ? (
                    <SoftBadge bg="danger">{row.original.quantiteReserve}</SoftBadge>
                ) : row.original.quantiteReserve == row.original.quantiteAlerteReserve ? (
                    <SoftBadge bg="warning">{row.original.quantiteReserve}</SoftBadge>
                ) : (
                    <SoftBadge bg="success">{row.original.quantiteReserve}</SoftBadge>
                );
            },
        },
        {
            accessorKey: 'peremptionReserve',
            header: 'Péremption',
            isHidden: !displayPeremptionReserve,
            cell: ({ row }) => {
                return row.original.peremptionReserve != null ? (
                    new Date(row.original.peremptionReserve) < new Date() ? (
                        <SoftBadge bg="danger">
                            {dayjs(row.original.peremptionReserve).format('DD/MM/YYYY')}
                        </SoftBadge>
                    ) : new Date(row.original.peremptionNotificationReserve) < new Date() ? (
                        <SoftBadge bg="warning">
                            {dayjs(row.original.peremptionReserve).format('DD/MM/YYYY')}
                        </SoftBadge>
                    ) : (
                        <SoftBadge bg="success">
                            {dayjs(row.original.peremptionReserve).format('DD/MM/YYYY')}
                        </SoftBadge>
                    )
                ) : null;
            },
        },
        {
            accessorKey: 'commentairesReserveElement',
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
                        {row.original.inventaireEnCours ? (
                            <SoftBadge bg="danger">INVENTAIRE EN COURS</SoftBadge>
                        ) : (
                            <>
                                {HabilitationService.habilitations['reserve_modification'] ? (
                                    <ReservesMaterielsForm
                                        idReserveElement={row.original.idReserveElement}
                                        element={row.original}
                                        setPageNeedsRefresh={setPageNeedsRefresh}
                                    />
                                ) : null}
                                {HabilitationService.habilitations['reserve_suppression'] ? (
                                    <ReservesMaterielsDeleteModal
                                        idReserveElement={row.original.idReserveElement}
                                        setPageNeedsRefresh={setPageNeedsRefresh}
                                    />
                                ) : null}
                            </>
                        )}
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
                    topButtonShow={true}
                    topButton={
                        HabilitationService.habilitations['reserve_ajout'] ? (
                            <ReservesMaterielsForm
                                idConteneur={filterIdConteneur}
                                setPageNeedsRefresh={setPageNeedsRefresh}
                            />
                        ) : null
                    }
                />
            ) : (
                <LoaderInfiniteLoop />
            )}
        </>
    );
};

export default ReservesMaterielsTable;
