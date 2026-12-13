import { useState } from 'react';
import { Modal, Button } from 'react-bootstrap';
import dayjs from 'helpers/dates';
import SoftBadge from 'components/common/SoftBadge';
import GPMtable from 'components/gpmTable/gpmTable';
import IconButton from 'components/common/IconButton';
import { vehiculesDesinfectionsDelete } from 'helpers/deleteModalWarningContent';

import HabilitationService from 'services/habilitationsService';

import { Axios } from 'helpers/axios';

import VehiculeDesinfectionsAlertes from './vehiculeDesinfectionsAlertes';
import VehiculeDesinfectionsForm from './vehiculeDesinfectionsForm';

/**
 * Désinfections d'un véhicule avec ajout et modification ({@link VehiculeDesinfectionsForm}), suppression, et
 * gestion des récurrences ({@link VehiculeDesinfectionsAlertes}), selon `desinfections_*`.
 *
 * @param {object} props
 * @param {number|string} props.idVehicule Véhicule.
 * @param {boolean} props.vehiculeNotification Notifications activées sur le véhicule (sinon un avertissement est
 *        affiché dans la gestion des alertes).
 * @param {Array<object>} props.desinfections Désinfections.
 * @param {Array<object>} props.desinfectionsAlertes Récurrences par type de désinfection.
 * @param {Function} props.recharger Recharge les données après un enregistrement.
 */
const VehiculeDesinfections = ({
    idVehicule,
    vehiculeNotification,
    desinfections,
    desinfectionsAlertes,
    recharger,
}) => {
    const colonnes = [
        {
            accessorKey: 'dateDesinfection',
            header: 'Date',
            cell: ({ getValue }) => {
                const value = getValue();
                return dayjs(value).format('DD/MM/YYYY');
            },
        },
        {
            accessorKey: 'libelleVehiculesDesinfectionsType',
            header: 'Désinfection',
        },
        {
            accessorKey: 'identifiant',
            header: 'Intervenant',
        },
        {
            accessorKey: 'actions',
            header: 'Actions',
            cell: ({ row }) => {
                return (
                    <>
                        {HabilitationService.habilitations['desinfections_modification'] ? (
                            <VehiculeDesinfectionsForm
                                idVehicule={idVehicule}
                                desinfection={row.original}
                                idVehiculesDesinfection={row.original.idVehiculesDesinfection}
                                recharger={recharger}
                            />
                        ) : null}

                        {HabilitationService.habilitations['desinfections_suppression'] ? (
                            <IconButton
                                icon="trash"
                                size="sm"
                                variant="outline-danger"
                                className="me-1"
                                onClick={() => {
                                    handleShowDeleteModal(row.original.idVehiculesDesinfection);
                                }}
                            />
                        ) : null}
                    </>
                );
            },
        },
    ];

    /* DELETE */
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteModalIdVehiculesDesinfection, setDeleteModalIdVehiculesDesinfection] = useState();
    const [isLoading, setIsLoading] = useState(false);

    const handleCloseDeleteModal = () => {
        setDeleteModalIdVehiculesDesinfection();
        setShowDeleteModal(false);
        setIsLoading(false);
    };
    const handleShowDeleteModal = (id) => {
        setDeleteModalIdVehiculesDesinfection(id);
        setShowDeleteModal(true);
    };

    const supprimerEntree = async () => {
        try {
            setIsLoading(true);

            await Axios.post('/vehicules/deleteDesinfection', {
                idVehiculesDesinfection: deleteModalIdVehiculesDesinfection,
            });

            recharger();
            handleCloseDeleteModal();
            setIsLoading(false);
        } catch (e) {
            console.log(e);
        }
    };

    return (
        <>
            <center className="mb-3">
                {desinfectionsAlertes.map((alerte) => {
                    return (
                        <SoftBadge
                            key={alerte.idVehiculesDesinfectionsType}
                            className="fs--1 me-1 mb-1"
                            bg={alerte.isInAlert ? 'danger' : 'success'}
                        >
                            {alerte.libelleVehiculesDesinfectionsType}
                        </SoftBadge>
                    );
                })}
            </center>

            <Modal
                show={showDeleteModal}
                onHide={handleCloseDeleteModal}
                backdrop="static"
                keyboard={false}
            >
                <Modal.Header closeButton>
                    <Modal.Title>Suppression</Modal.Title>
                </Modal.Header>
                <Modal.Body>{vehiculesDesinfectionsDelete}</Modal.Body>
                <Modal.Footer>
                    <Button
                        variant="secondary"
                        onClick={handleCloseDeleteModal}
                    >
                        Annuler
                    </Button>
                    <Button
                        variant="danger"
                        onClick={supprimerEntree}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Patientez...' : 'Supprimer'}
                    </Button>
                </Modal.Footer>
            </Modal>

            <GPMtable
                columns={colonnes}
                data={desinfections}
                topButtonShow={true}
                topButton={
                    <>
                        {HabilitationService.habilitations['desinfections_ajout'] ? (
                            <VehiculeDesinfectionsForm
                                idVehicule={idVehicule}
                                idVehiculesDesinfection={0}
                                recharger={recharger}
                                buttonSize="large"
                            />
                        ) : (
                            ''
                        )}

                        {HabilitationService.habilitations['vehicules_modification'] ? (
                            <VehiculeDesinfectionsAlertes
                                idVehicule={idVehicule}
                                vehiculeNotification={vehiculeNotification}
                                desinfectionsAlertes={desinfectionsAlertes}
                                recharger={recharger}
                            />
                        ) : (
                            ''
                        )}
                    </>
                }
            />
        </>
    );
};

export default VehiculeDesinfections;
