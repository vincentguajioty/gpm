import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';
import SoftBadge from 'components/common/SoftBadge';
import GPMtable from 'components/gpmTable/gpmTable';

import dayjs from 'helpers/dates';

import { nl2br } from 'helpers/nl2br';

import { Axios } from 'helpers/axios';
import HabilitationService from 'services/habilitationsService';

import VehiculesStockForm from './vehiculesStockForm';
import VehiculesStockDeleteModal from './vehiculesStockDeleteModal';

/**
 * Tableau du stock des véhicules (`vehicules/getAllVehiculesStock`) : quantité, péremption, remarques ; ajout et
 * modification ({@link VehiculesStockForm}), suppression ({@link VehiculesStockDeleteModal}).
 *
 * @param {object} props
 * @param {boolean} [props.display…=true] Affichage de chaque colonne : matériel, quantité, péremption, remarques,
 *        actions.
 * @param {boolean} [props.hideAddButton=false] Sans bouton d'ajout.
 */
const VehiculesStockTable = ({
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
            const getData = await Axios.get('/vehicules/getAllVehiculesStock');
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
                                recharger={rechargerPage}
                            />
                        ) : null}
                        {HabilitationService.habilitations['vehicules_suppression'] ? (
                            <VehiculesStockDeleteModal
                                idVehiculesStock={row.original.idVehiculesStock}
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
                        HabilitationService.habilitations['vehicules_ajout'] ? (
                            <VehiculesStockForm recharger={rechargerPage} />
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
