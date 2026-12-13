import { useState } from 'react';
import { Form, Table } from 'react-bootstrap';
import FalconComponentCard from 'components/common/FalconComponentCard';
import ActionButton from 'components/common/ActionButton';
import SoftBadge from 'components/common/SoftBadge';
import IconButton from 'components/common/IconButton';
import GPMtable from 'components/gpmTable/gpmTable';
import dayjs from 'helpers/dates';
import Select from 'react-select';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import HabilitationService from 'services/habilitationsService';

import AffectationExport from './affectationsExport';
import AffectationDateMassive from './affectationsDateMassive';
import AffectationDeleteMassif from './affectationsDeleteMassif';
import AffectationForm from './affectationsForm';
import AffectationReintegrer from './affectationReinteg';
import AffectationDelete from './affectationDelete';
import AffectationGestionRemplacement from './affectationGestRempl';
import AffectationGestionPret from './affectationGestPret';

/**
 * Affectations de tenues par personne : recherche d'une personne, puis ses éléments affectés (demandes de
 * remplacement et de prêt à traiter, modification, réintégration au stock, suppression définitive) ; ajout
 * ({@link AffectationForm}), export, et actions massives pour une personne (date de retour générale, tout rendu).
 *
 * @param {object} props
 * @param {Array<object>} [props.affectations=[]] Affectations groupées par personne.
 * @param {Array<object>} [props.affectationsRow=[]] Affectations, une ligne par élément.
 * @param {Array<object>} [props.catalogue=[]] Catalogue des tenues.
 * @param {Array<object>} [props.personnesExternes=[]] Personnes connues (suggestions).
 * @param {Function} props.recharger Recharge les données après un enregistrement.
 */
const AffectationDetails = ({
    affectations = [],
    affectationsRow = [],
    catalogue = [],
    personnesExternes = [],
    recharger,
}) => {
    //DisplayDetails
    const [displayIdExterne, setDisplayIdExterne] = useState();
    // Fiche affichée, déduite de l'externe choisi (avant : états recopiés dans un effet)
    const affectationsTrouvees = displayIdExterne
        ? affectations.filter((affect) => affect.idExterne == displayIdExterne)
        : [];
    const displayBoxWithDetails = affectationsTrouvees.length == 1;
    const affectationToDisplay = displayBoxWithDetails ? affectationsTrouvees[0] : [];

    const resetDisplay = () => {
        setDisplayIdExterne();
    };

    const colonnesForDetailedDisplay = [
        {
            accessorKey: 'libelleMateriel',
            header: 'Element',
            cell: ({ row, getValue }) => {
                const value = getValue();
                return (
                    <>
                        {row.original.demandeBenevoleRemplacement ? (
                            <>
                                <SoftBadge
                                    bg="warning"
                                    className="me-1"
                                >
                                    Demande de remplacement
                                </SoftBadge>
                                <br />
                            </>
                        ) : null}
                        {row.original.demandeBenevolePret ? (
                            <>
                                <SoftBadge
                                    bg="warning"
                                    className="me-1"
                                >
                                    Demande de prêt
                                </SoftBadge>
                                <br />
                            </>
                        ) : null}
                        {value}
                    </>
                );
            },
        },
        {
            accessorKey: 'taille',
            header: 'Taille',
        },
        {
            accessorKey: 'dateAffectation',
            header: 'Affecté le',
            cell: ({ getValue }) => {
                const value = getValue();
                return value != null ? dayjs(value).format('DD/MM/YYYY') : null;
            },
        },
        {
            accessorKey: 'dateRetour',
            header: 'Retour prévu le',
            cell: ({ row, getValue }) => {
                const value = getValue();
                return (
                    <>
                        {value != null ? (
                            new Date(value) < new Date() ? (
                                <SoftBadge bg="danger">
                                    {dayjs(value).format('DD/MM/YYYY')}
                                </SoftBadge>
                            ) : (
                                <SoftBadge bg="success">
                                    {dayjs(value).format('DD/MM/YYYY')}
                                </SoftBadge>
                            )
                        ) : null}
                        {row.original.notifPersonne == true ? (
                            <SoftBadge
                                bg="info"
                                className="ms-1"
                            >
                                <FontAwesomeIcon icon="bell" />
                            </SoftBadge>
                        ) : null}
                    </>
                );
            },
        },
        {
            accessorKey: 'idTenue',
            header: 'Actions',
            cell: ({ row, getValue }) => {
                const value = getValue();
                return (
                    <>
                        {HabilitationService.habilitations['tenues_modification'] &&
                        row.original.demandeBenevoleRemplacement == true ? (
                            <>
                                <AffectationGestionRemplacement
                                    idTenue={value}
                                    tenue={row.original}
                                    recharger={recharger}
                                />
                                <br />
                            </>
                        ) : null}
                        {HabilitationService.habilitations['tenues_modification'] &&
                        row.original.demandeBenevolePret == true ? (
                            <>
                                <AffectationGestionPret
                                    idTenue={value}
                                    tenue={row.original}
                                    recharger={recharger}
                                />
                                <br />
                            </>
                        ) : null}

                        {HabilitationService.habilitations['tenues_modification'] &&
                        row.original.demandeBenevolePret == false ? (
                            <AffectationForm
                                affectationsRow={affectationsRow}
                                catalogue={catalogue}
                                personnesExternes={personnesExternes}
                                recharger={recharger}
                                showEditButton={true}
                                editId={value}
                            />
                        ) : null}
                        {HabilitationService.habilitations['tenues_suppression'] &&
                        row.original.demandeBenevolePret == false ? (
                            <AffectationReintegrer
                                idTenue={value}
                                recharger={recharger}
                            />
                        ) : null}
                        {HabilitationService.habilitations['tenues_suppression'] ? (
                            <AffectationDelete
                                idTenue={value}
                                recharger={recharger}
                            />
                        ) : null}
                    </>
                );
            },
        },
    ];

    return (
        <>
            {!displayBoxWithDetails ? (
                <>
                    <FalconComponentCard
                        noGuttersBottom
                        className="mb-3 mt-3"
                    >
                        <FalconComponentCard.Body
                            scope={{ ActionButton }}
                            noLight
                        >
                            {HabilitationService.habilitations['tenues_ajout'] ? (
                                <AffectationForm
                                    affectationsRow={affectationsRow}
                                    catalogue={catalogue}
                                    personnesExternes={personnesExternes}
                                    recharger={recharger}
                                    showAddButton={true}
                                />
                            ) : null}

                            {HabilitationService.habilitations['tenues_lecture'] ? (
                                <AffectationExport />
                            ) : null}

                            <Form.Group className="mb-3">
                                <Form.Label>Rechercher une personne</Form.Label>
                                <Select
                                    id="idExterne"
                                    name="idExterne"
                                    size="sm"
                                    classNamePrefix="react-select"
                                    closeMenuOnSelect={true}
                                    isClearable={true}
                                    isSearchable={true}
                                    placeholder="Aucune personne connue selectionnée"
                                    options={personnesExternes}
                                    value={personnesExternes.find(
                                        (c) => c.value === displayIdExterne,
                                    )}
                                    onChange={(val) =>
                                        val != null
                                            ? setDisplayIdExterne(val.value)
                                            : setDisplayIdExterne(null)
                                    }
                                />
                            </Form.Group>
                        </FalconComponentCard.Body>
                    </FalconComponentCard>
                </>
            ) : null}

            {displayBoxWithDetails ? (
                <FalconComponentCard
                    noGuttersBottom
                    className="mb-3 mt-3"
                >
                    <FalconComponentCard.Body
                        scope={{ ActionButton }}
                        noLight
                    >
                        <IconButton
                            icon="arrow-left"
                            size="sm"
                            variant="outline-secondary"
                            onClick={resetDisplay}
                        >
                            Retour
                        </IconButton>

                        <Table
                            className="fs--1 mt-3"
                            size="sm"
                            responsive
                        >
                            <tr>
                                <td
                                    className="bg-100"
                                    style={{ width: '30%' }}
                                >
                                    Personne
                                </td>
                                <td>{affectationToDisplay.nomPrenomExterne}</td>
                            </tr>
                            <tr>
                                <td
                                    className="bg-100"
                                    style={{ width: '30%' }}
                                >
                                    Mail de contact
                                </td>
                                <td>{affectationToDisplay.mailExterne}</td>
                            </tr>
                            <tr>
                                <td
                                    className="bg-100"
                                    style={{ width: '30%' }}
                                >
                                    Actions massives
                                </td>
                                <td>
                                    {HabilitationService.habilitations['tenues_modification'] ? (
                                        <AffectationDateMassive
                                            recharger={recharger}
                                            displayIdExterne={displayIdExterne}
                                        />
                                    ) : null}
                                    {HabilitationService.habilitations['tenues_suppression'] ? (
                                        <AffectationDeleteMassif
                                            recharger={recharger}
                                            displayIdExterne={displayIdExterne}
                                        />
                                    ) : null}
                                </td>
                            </tr>
                        </Table>

                        <GPMtable
                            columns={colonnesForDetailedDisplay}
                            data={affectationToDisplay.affectations}
                            topButtonShow={false}
                        />
                    </FalconComponentCard.Body>
                </FalconComponentCard>
            ) : null}
        </>
    );
};

export default AffectationDetails;
