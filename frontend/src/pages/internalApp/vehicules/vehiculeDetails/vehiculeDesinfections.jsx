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

const VehiculeDesinfections = ({
    idVehicule,
    vehiculeNotification,
    desinfections,
    desinfectionsAlertes,
    setPageNeedsRefresh,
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
                                setPageNeedsRefresh={setPageNeedsRefresh}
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
    const [isLoading, setLoading] = useState(false);

    const handleCloseDeleteModal = () => {
        setDeleteModalIdVehiculesDesinfection();
        setShowDeleteModal(false);
        setLoading(false);
    };
    const handleShowDeleteModal = (id) => {
        setDeleteModalIdVehiculesDesinfection(id);
        setShowDeleteModal(true);
    };

    const supprimerEntree = async () => {
        try {
            setLoading(true);

            await Axios.post('/vehicules/deleteDesinfection', {
                idVehiculesDesinfection: deleteModalIdVehiculesDesinfection,
            });

            setPageNeedsRefresh(true);
            handleCloseDeleteModal();
            setLoading(false);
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
                                setPageNeedsRefresh={setPageNeedsRefresh}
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
                                setPageNeedsRefresh={setPageNeedsRefresh}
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
