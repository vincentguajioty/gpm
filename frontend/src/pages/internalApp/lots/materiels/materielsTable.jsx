import { useState, useEffect } from 'react';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';
import SoftBadge from 'components/common/SoftBadge';
import GPMtable from 'components/gpmTable/gpmTable';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import dayjs from 'helpers/dates';

import { nl2br } from 'helpers/nl2br';

import { Axios } from 'helpers/axios';
import HabilitationService from 'services/habilitationsService';

import MaterielsForm from './materielsForm';
import MaterielsDeleteModal from './materielsDeleteModal';
import TransfertsMaterielsOpe from '../transferts/transfertsMaterielsOpe';

const MaterielsTable = ({
    displayLibelleMateriel = true,
    displayLibelleEmplacement = true,
    displayLibelleSac = true,
    displayLibelleLot = true,
    displayQuantite = true,
    displayPeremption = true,
    displayLibelleMaterielsEtat = true,
    displayNotif = true,
    displayRemarques = true,
    displayActions = true,
    filterIdEmplacement = null,
    hideAddButton = false,
}) => {
    const [pageNeedsRefresh, setPageNeedsRefresh] = useState(false);

    const [readyToDisplay, setReadyToDisplay] = useState(false);
    const [materiels, setMateriels] = useState([]);

    const initPage = async () => {
        try {
            const getData = await Axios.post('/materiels/getMateriels', {
                filterIdEmplacement: filterIdEmplacement,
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
        setReadyToDisplay(false);
        initPage();
    }, [filterIdEmplacement]);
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
            accessorKey: 'libelleEmplacement',
            header: 'Emplacement',
            isHidden: !displayLibelleEmplacement,
        },
        {
            accessorKey: 'libelleSac',
            header: 'Sac',
            isHidden: !displayLibelleSac,
        },
        {
            accessorKey: 'libelleLot',
            header: 'Lot',
            isHidden: !displayLibelleLot,
        },
        {
            accessorKey: 'quantite',
            header: 'Quantité',
            isHidden: !displayQuantite,
            cell: ({ row }) => {
                return row.original.quantite < row.original.quantiteAlerte ? (
                    <SoftBadge bg="danger">{row.original.quantite}</SoftBadge>
                ) : row.original.quantite == row.original.quantiteAlerte ? (
                    <SoftBadge bg="warning">{row.original.quantite}</SoftBadge>
                ) : (
                    <SoftBadge bg="success">{row.original.quantite}</SoftBadge>
                );
            },
        },
        {
            accessorKey: 'peremption',
            header: 'Péremption',
            isHidden: !displayPeremption,
            cell: ({ row }) => {
                return row.original.peremption != null ? (
                    new Date(row.original.peremption) < new Date() ? (
                        <SoftBadge bg="danger">
                            {dayjs(row.original.peremption).format('DD/MM/YYYY')}
                        </SoftBadge>
                    ) : new Date(row.original.peremptionNotification) < new Date() ? (
                        <SoftBadge bg="warning">
                            {dayjs(row.original.peremption).format('DD/MM/YYYY')}
                        </SoftBadge>
                    ) : (
                        <SoftBadge bg="success">
                            {dayjs(row.original.peremption).format('DD/MM/YYYY')}
                        </SoftBadge>
                    )
                ) : null;
            },
        },
        {
            accessorKey: 'libelleMaterielsEtat',
            header: 'Etat',
            isHidden: !displayLibelleMaterielsEtat,
        },
        {
            accessorKey: 'notif',
            header: 'Notifications',
            isHidden: !displayNotif,
            cell: ({ row }) => {
                return row.original.idNotificationEnabled != 1 ? (
                    <FontAwesomeIcon icon="bell-slash" />
                ) : (
                    <FontAwesomeIcon icon="bell" />
                );
            },
        },
        {
            accessorKey: 'commentairesElement',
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
                                {HabilitationService.habilitations['reserve_ReserveVersLot'] ? (
                                    <TransfertsMaterielsOpe
                                        idElement={row.original.idElement}
                                        setPageNeedsRefresh={setPageNeedsRefresh}
                                    />
                                ) : null}
                                {HabilitationService.habilitations['materiel_modification'] ? (
                                    <MaterielsForm
                                        idElement={row.original.idElement}
                                        element={row.original}
                                        setPageNeedsRefresh={setPageNeedsRefresh}
                                    />
                                ) : null}
                                {HabilitationService.habilitations['materiel_suppression'] ? (
                                    <MaterielsDeleteModal
                                        idElement={row.original.idElement}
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
                    topButtonShow={!hideAddButton}
                    topButton={
                        HabilitationService.habilitations['materiel_ajout'] ? (
                            <MaterielsForm
                                setPageNeedsRefresh={setPageNeedsRefresh}
                                idEmplacement={filterIdEmplacement}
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

export default MaterielsTable;
