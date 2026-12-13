import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import FalconComponentCard from 'components/common/FalconComponentCard';
import ActionButton from 'components/common/ActionButton';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';
import SoftBadge from 'components/common/SoftBadge';
import GPMtable from 'components/gpmTable/gpmTable';
import dayjs from 'helpers/dates';
import { nl2br } from 'helpers/nl2br';

import HabilitationService from 'services/habilitationsService';
import ToDoListForm from './todoListForm';

import { Axios } from 'helpers/axios';

/**
 * Carte d'une liste de tâches (titre, priorité, échéance, affectations), avec les actions de {@link ToDoListForm}.
 *
 * @param {object} props
 * @param {'all'|'unaffected'|'finished'|'individual'} [props.filtre='all'] Tâches affichées : toutes, non affectées,
 *        terminées, ou celles d'une personne.
 * @param {number|string} [props.idPersonne] Personne (filtre `individual`).
 * @param {string} [props.titreBox='Taches'] Titre de la carte.
 * @param {boolean} [props.displayFullDescription=true] Affiche le descriptif complet.
 * @param {boolean} [props.displayAllActions=true] Affiche toutes les actions.
 * @param {number} props.versionTaches Numéro de version tenu par la page : chaque changement recharge la liste.
 * @param {Function} props.rechargerTaches Recharge toutes les listes de la page.
 */
const ToDoListTable = ({
    filtre = 'all', //all unaffected finished individual
    idPersonne,
    titreBox = 'Taches',
    displayFullDescription = true,
    displayAllActions = true,
    versionTaches,
    rechargerTaches,
}) => {
    const [readyToDisplay, setReadyToDisplay] = useState(false);
    const [colonnes, setColonnes] = useState([]);
    const [taches, setTaches] = useState([]);
    const [showAddButton, setShowAddButton] = useState(false);

    const initPage = useCallback(
        async (estActif = () => true) => {
            try {
                let getData;
                switch (filtre) {
                    case 'all':
                        getData = await Axios.get('todolist/getAllTDL');
                        setTaches(getData.data);
                        setColonnes([
                            {
                                accessorKey: 'titre',
                                header: 'Titre',
                            },
                            {
                                accessorKey: 'details',
                                header: 'Description',
                                cell: ({ getValue }) => {
                                    const value = getValue();
                                    return nl2br(value);
                                },
                                isHidden: !displayFullDescription,
                            },
                            {
                                accessorKey: 'dateCreation',
                                header: 'Crée le',
                                cell: ({ getValue }) => {
                                    const value = getValue();
                                    return value != null
                                        ? dayjs(value).format('DD/MM/YYYY HH:mm')
                                        : null;
                                },
                            },
                            {
                                accessorKey: 'dateExecution',
                                header: 'A faire avant',
                                cell: ({ getValue }) => {
                                    const value = getValue();
                                    return value != null
                                        ? dayjs(value).format('DD/MM/YYYY HH:mm')
                                        : null;
                                },
                            },
                            {
                                accessorKey: 'dateCloture',
                                header: 'Close le',
                                cell: ({ getValue }) => {
                                    const value = getValue();
                                    return value != null
                                        ? dayjs(value).format('DD/MM/YYYY HH:mm')
                                        : null;
                                },
                            },
                            {
                                accessorKey: 'libellePriorite',
                                header: 'Priorite',
                                cell: ({ row }) => {
                                    return row.original.idTDLpriorite > 0 ? (
                                        <SoftBadge bg={row.original.couleurPriorite}>
                                            {row.original.libellePriorite}
                                        </SoftBadge>
                                    ) : null;
                                },
                            },
                            {
                                accessorKey: 'idExecutant',
                                header: 'Affectée à',
                                cell: ({ getValue }) => {
                                    const value = getValue();
                                    return (
                                        <>
                                            {value.map((personne) => {
                                                return (
                                                    <SoftBadge
                                                        key={personne.idPersonne}
                                                        bg="secondary"
                                                        className="me-1"
                                                    >
                                                        {personne.prenomPersonne}{' '}
                                                        {personne.nomPersonne}
                                                    </SoftBadge>
                                                );
                                            })}
                                        </>
                                    );
                                },
                            },
                            {
                                accessorKey: 'actions',
                                header: 'Actions',
                                cell: ({ row }) => {
                                    return (
                                        <ToDoListForm
                                            idTache={row.original.idTache}
                                            isOwnTDL={
                                                row.original.idExecutant.filter(
                                                    (personne) =>
                                                        personne.idPersonne ==
                                                        HabilitationService.habilitations
                                                            .idPersonne,
                                                ).length > 0
                                                    ? true
                                                    : false
                                            }
                                            isCompleted={
                                                row.original.dateCloture != null ? true : false
                                            }
                                            showResolvedButton={true}
                                            showEditButton={true}
                                            showAffectationButton={true}
                                            showDeleteButton={true}
                                            rechargerTaches={rechargerTaches}
                                        />
                                    );
                                },
                            },
                        ]);
                        setShowAddButton(true);
                        break;

                    case 'unaffected':
                        getData = await Axios.get('todolist/getUnaffectedTDL');
                        setTaches(getData.data);
                        setColonnes([
                            {
                                accessorKey: 'titre',
                                header: 'Titre',
                            },
                            {
                                accessorKey: 'dateExecution',
                                header: 'A faire avant',
                                cell: ({ getValue }) => {
                                    const value = getValue();
                                    return value != null
                                        ? dayjs(value).format('DD/MM/YYYY HH:mm')
                                        : null;
                                },
                            },
                            {
                                accessorKey: 'libellePriorite',
                                header: 'Priorite',
                                cell: ({ row }) => {
                                    return row.original.idTDLpriorite > 0 ? (
                                        <SoftBadge bg={row.original.couleurPriorite}>
                                            {row.original.libellePriorite}
                                        </SoftBadge>
                                    ) : null;
                                },
                            },
                            {
                                accessorKey: 'actions',
                                header: 'Actions',
                                cell: ({ row }) => {
                                    return (
                                        <ToDoListForm
                                            idTache={row.original.idTache}
                                            isOwnTDL={false}
                                            isCompleted={
                                                row.original.dateCloture != null ? true : false
                                            }
                                            showResolvedButton={true}
                                            showEditButton={true}
                                            showAffectationButton={true}
                                            showDeleteButton={true}
                                            rechargerTaches={rechargerTaches}
                                        />
                                    );
                                },
                            },
                        ]);
                        setShowAddButton(true);
                        break;

                    case 'finished':
                        getData = await Axios.get('todolist/getClosedTDL');
                        setTaches(getData.data);
                        setColonnes([
                            {
                                accessorKey: 'titre',
                                header: 'Titre',
                            },
                            {
                                accessorKey: 'dateCloture',
                                header: 'Close le',
                                cell: ({ getValue }) => {
                                    const value = getValue();
                                    return value != null
                                        ? dayjs(value).format('DD/MM/YYYY HH:mm')
                                        : null;
                                },
                            },
                            {
                                accessorKey: 'libellePriorite',
                                header: 'Priorite',
                                cell: ({ row }) => {
                                    return row.original.idTDLpriorite > 0 ? (
                                        <SoftBadge bg={row.original.couleurPriorite}>
                                            {row.original.libellePriorite}
                                        </SoftBadge>
                                    ) : null;
                                },
                            },
                            {
                                accessorKey: 'actions',
                                header: 'Actions',
                                cell: ({ row }) => {
                                    return (
                                        <ToDoListForm
                                            idTache={row.original.idTache}
                                            isOwnTDL={
                                                row.original.idExecutant.filter(
                                                    (personne) =>
                                                        personne.idPersonne ==
                                                        HabilitationService.habilitations
                                                            .idPersonne,
                                                ).length > 0
                                                    ? true
                                                    : false
                                            }
                                            isCompleted={
                                                row.original.dateCloture != null ? true : false
                                            }
                                            showResolvedButton={true}
                                            showEditButton={true}
                                            showAffectationButton={true}
                                            showDeleteButton={true}
                                            rechargerTaches={rechargerTaches}
                                        />
                                    );
                                },
                            },
                        ]);
                        setShowAddButton(false);
                        break;

                    case 'individual':
                        getData = await Axios.post('todolist/getTDLonePerson', {
                            idPersonne: idPersonne,
                        });
                        setTaches(getData.data);
                        setColonnes([
                            {
                                accessorKey: 'titre',
                                header: 'Titre',
                            },
                            {
                                accessorKey: 'details',
                                header: 'Description',
                                cell: ({ getValue }) => {
                                    const value = getValue();
                                    return nl2br(value);
                                },
                                isHidden: !displayFullDescription,
                            },
                            {
                                accessorKey: 'dateExecution',
                                header: 'A faire avant',
                                cell: ({ getValue }) => {
                                    const value = getValue();
                                    return value != null
                                        ? dayjs(value).format('DD/MM/YYYY HH:mm')
                                        : null;
                                },
                            },
                            {
                                accessorKey: 'libellePriorite',
                                header: 'Priorite',
                                cell: ({ row }) => {
                                    return row.original.idTDLpriorite > 0 ? (
                                        <SoftBadge bg={row.original.couleurPriorite}>
                                            {row.original.libellePriorite}
                                        </SoftBadge>
                                    ) : null;
                                },
                            },
                            {
                                accessorKey: 'actions',
                                header: 'Actions',
                                cell: ({ row }) => {
                                    return (
                                        <ToDoListForm
                                            idTache={row.original.idTache}
                                            isOwnTDL={
                                                row.original.idExecutant.filter(
                                                    (personne) =>
                                                        personne.idPersonne ==
                                                        HabilitationService.habilitations
                                                            .idPersonne,
                                                ).length > 0
                                                    ? true
                                                    : false
                                            }
                                            isCompleted={
                                                row.original.dateCloture != null ? true : false
                                            }
                                            showResolvedButton={true}
                                            showEditButton={displayAllActions}
                                            showAffectationButton={displayAllActions}
                                            showDeleteButton={displayAllActions}
                                            rechargerTaches={rechargerTaches}
                                        />
                                    );
                                },
                            },
                        ]);
                        setShowAddButton(false);
                        break;

                    default:
                        console.log('Erreur de chargement du composant');
                        return;
                }
                if (!estActif()) {
                    return;
                }

                setReadyToDisplay(true);
            } catch (error) {
                console.log(error);
            }
        },
        [filtre, displayFullDescription, rechargerTaches, idPersonne, displayAllActions],
    );

    useChargement(initPage, versionTaches);

    return (
        <>
            <FalconComponentCard
                noGuttersBottom
                className="mb-3"
            >
                {showAddButton ? <FalconComponentCard.Header title={titreBox} /> : null}
                <FalconComponentCard.Body
                    scope={{ ActionButton }}
                    noLight
                >
                    {readyToDisplay ? (
                        <GPMtable
                            columns={colonnes}
                            data={taches}
                            topButtonShow={true}
                            topButton={
                                showAddButton ? (
                                    <ToDoListForm
                                        idTache={0}
                                        showAddButton={true}
                                        rechargerTaches={rechargerTaches}
                                    />
                                ) : (
                                    <h5>{titreBox}</h5>
                                )
                            }
                        />
                    ) : (
                        <LoaderInfiniteLoop />
                    )}
                </FalconComponentCard.Body>
            </FalconComponentCard>
        </>
    );
};

export default ToDoListTable;
