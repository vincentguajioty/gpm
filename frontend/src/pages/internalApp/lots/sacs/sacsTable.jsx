import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';
import SoftBadge from 'components/common/SoftBadge';
import GPMtable from 'components/gpmTable/gpmTable';

import { Axios } from 'helpers/axios';
import HabilitationService from 'services/habilitationsService';

import SacsDeleteModal from './sacsDeleteModal';
import SacsForm from './sacsForm';
import SacsContentModal from './sacsContentModal';

/**
 * Tableau des sacs (`sacs/getSacs`) : lot, contenu ({@link SacsContentModal}), ajout et modification
 * ({@link SacsForm}), suppression ({@link SacsDeleteModal}), selon `sac_ajout`, `sac_modification`, `sac_suppression`.
 *
 * @param {object} props
 * @param {boolean} [props.display…=true] Affichage de chaque colonne : libellé, lot, contenu, actions.
 * @param {number|null} [props.filterIdLot=null] Seulement les sacs de ce lot.
 */
const SacsTable = ({
    displayLibelleSac = true,
    displayLibelleLot = true,
    displayContenu = true,
    displayActions = true,
    filterIdLot = null,
}) => {
    const [readyToDisplay, setReadyToDisplay] = useState(false);
    const [sacs, setSacs] = useState([]);

    const initPage = useCallback(
        async (estActif = () => true) => {
            try {
                const getData = await Axios.post('/sacs/getSacs', {
                    filterIdLot: filterIdLot,
                });
                if (!estActif()) {
                    return;
                }
                setSacs(getData.data);

                setReadyToDisplay(true);
            } catch (error) {
                console.log(error);
            }
        },
        [filterIdLot],
    );

    const { recharger } = useChargement(initPage);

    const colonnes = [
        {
            accessorKey: 'libelleSac',
            header: 'Libellé',
            isHidden: !displayLibelleSac,
        },
        {
            accessorKey: 'libelleLot',
            header: 'Lot',
            isHidden: !displayLibelleLot,
        },
        {
            accessorKey: 'contenu',
            header: 'Contenu',
            isHidden: !displayContenu,
            cell: ({ row }) => {
                return (
                    <SacsContentModal
                        idSac={row.original.idSac}
                        libelleSac={row.original.libelleSac}
                        inventaireEnCours={row.original.inventaireEnCours}
                    />
                );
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
                                {HabilitationService.habilitations['sac_modification'] ? (
                                    <SacsForm
                                        idSac={row.original.idSac}
                                        element={row.original}
                                        recharger={recharger}
                                    />
                                ) : null}
                                {HabilitationService.habilitations['sac_suppression'] ? (
                                    <SacsDeleteModal
                                        idSac={row.original.idSac}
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
                    data={sacs}
                    topButtonShow={true}
                    topButton={
                        HabilitationService.habilitations['sac_ajout'] ? (
                            <SacsForm recharger={recharger} />
                        ) : null
                    }
                />
            ) : (
                <LoaderInfiniteLoop />
            )}
        </>
    );
};

export default SacsTable;
