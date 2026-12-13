import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';
import SoftBadge from 'components/common/SoftBadge';
import GPMtable from 'components/gpmTable/gpmTable';
import dayjs from 'helpers/dates';

import { nl2br } from 'helpers/nl2br';

import { Axios } from 'helpers/axios';
import HabilitationService from 'services/habilitationsService';

import ReservesMaterielsForm from './materielsForm';
import ReservesMaterielsDeleteModal from './materielsDeleteModal';

/**
 * Tableau du matériel des réserves (`reserves/getReservesMateriels`) : conteneur, quantité, péremption, remarques ;
 * ajout et modification ({@link ReservesMaterielsForm}), suppression ({@link ReservesMaterielsDeleteModal}), selon
 * `reserve_ajout`, `reserve_modification`, `reserve_suppression`.
 *
 * @param {object} props
 * @param {boolean} [props.display…=true] Affichage de chaque colonne : matériel, conteneur, quantité, péremption,
 *        remarques, actions.
 * @param {number|null} [props.filterIdConteneur=null] Seulement le matériel de ce conteneur.
 */
const ReservesMaterielsTable = ({
    displayLibelleMateriel = true,
    displayLibelleConteneur = true,
    displayQuantiteReserve = true,
    displayPeremptionReserve = true,
    displayRemarques = true,
    displayActions = true,
    filterIdConteneur = null,
}) => {
    const [readyToDisplay, setReadyToDisplay] = useState(false);
    const [materiels, setMateriels] = useState([]);

    const initPage = useCallback(
        async (estActif = () => true) => {
            try {
                const getData = await Axios.post('/reserves/getReservesMateriels', {
                    filterIdConteneur: filterIdConteneur,
                });
                if (!estActif()) {
                    return;
                }
                setMateriels(getData.data);

                setReadyToDisplay(true);
            } catch (error) {
                console.log(error);
            }
        },
        [filterIdConteneur],
    );

    const { recharger } = useChargement(initPage);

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
                                        recharger={recharger}
                                    />
                                ) : null}
                                {HabilitationService.habilitations['reserve_suppression'] ? (
                                    <ReservesMaterielsDeleteModal
                                        idReserveElement={row.original.idReserveElement}
                                        recharger={recharger}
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
                                recharger={recharger}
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
