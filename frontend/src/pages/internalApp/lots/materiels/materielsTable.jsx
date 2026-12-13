import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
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

/**
 * Tableau du matériel des lots (`materiels/getMateriels`) : quantités, péremption, état, notifications ; transfert
 * depuis une réserve ({@link TransfertsMaterielsOpe}, `reserve_ReserveVersLot`), ajout et modification ({@link
 * MaterielsForm}), suppression ({@link MaterielsDeleteModal}).
 *
 * @param {object} props
 * @param {boolean} [props.display…=true] Affichage de chaque colonne : matériel, emplacement, sac, lot, quantité,
 *        péremption, état, notifications, remarques, actions.
 * @param {number|null} [props.filterIdEmplacement=null] Seulement le matériel de cet emplacement.
 * @param {boolean} [props.hideAddButton=false] Sans bouton d'ajout.
 */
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
    const [readyToDisplay, setReadyToDisplay] = useState(false);
    const [materiels, setMateriels] = useState([]);

    const initPage = useCallback(
        async (estActif = () => true) => {
            try {
                const getData = await Axios.post('/materiels/getMateriels', {
                    filterIdEmplacement: filterIdEmplacement,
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
        [filterIdEmplacement],
    );

    const { chargementInitial, recharger } = useChargement(initPage);
    const rechargerPage = () => {
        setReadyToDisplay(false);
        recharger();
    };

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
                                        recharger={rechargerPage}
                                    />
                                ) : null}
                                {HabilitationService.habilitations['materiel_modification'] ? (
                                    <MaterielsForm
                                        idElement={row.original.idElement}
                                        element={row.original}
                                        recharger={rechargerPage}
                                    />
                                ) : null}
                                {HabilitationService.habilitations['materiel_suppression'] ? (
                                    <MaterielsDeleteModal
                                        idElement={row.original.idElement}
                                        recharger={rechargerPage}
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
            {readyToDisplay && !chargementInitial ? (
                <GPMtable
                    columns={colonnes}
                    data={materiels}
                    topButtonShow={!hideAddButton}
                    topButton={
                        HabilitationService.habilitations['materiel_ajout'] ? (
                            <MaterielsForm
                                recharger={rechargerPage}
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
