import { useState } from 'react';
import { Table, Modal, Button } from 'react-bootstrap';
import dayjs from 'helpers/dates';
import SoftBadge from 'components/common/SoftBadge';
import GPMtable from 'components/gpmTable/gpmTable';
import IconButton from 'components/common/IconButton';
import { vehiculesHealthDelete } from 'helpers/deleteModalWarningContent';

import HabilitationService from 'services/habilitationsService';

import { Axios } from 'helpers/axios';

import VehiculeMaintenancesRegulieresAlertes from './vehiculeMntRegulieresAlertes';
import VehiculeMaintenancesRegulieresForm from './vehiculeMntRegulieresForm';
import { nl2br } from 'helpers/nl2br';

/**
 * Maintenances régulières d'un véhicule (vidange, contrôle…) avec ajout et modification
 * ({@link VehiculeMaintenancesRegulieresForm}), suppression, et gestion des récurrences
 * ({@link VehiculeMaintenancesRegulieresAlertes}), selon `vehiculeHealth_*`.
 *
 * @param {object} props
 * @param {number|string} props.idVehicule Véhicule.
 * @param {boolean} props.vehiculeNotification Notifications activées sur le véhicule (sinon un avertissement est
 *        affiché dans la gestion des alertes).
 * @param {Array<object>} props.maintenancesRegulieres Maintenances.
 * @param {Array<object>} props.maintenancesRegulieresAlertes Récurrences par type de maintenance.
 * @param {Function} props.recharger Recharge les données après un enregistrement.
 */
const VehiculeMaintenancesRegulieres = ({
    idVehicule,
    vehiculeNotification,
    maintenancesRegulieres,
    maintenancesRegulieresAlertes,
    recharger,
}) => {
    const colonnes = [
        {
            accessorKey: 'dateHealth',
            header: 'Date',
            cell: ({ getValue }) => {
                const value = getValue();
                return dayjs(value).format('DD/MM/YYYY');
            },
        },
        {
            accessorKey: 'checks',
            header: 'Interventions',
            cell: ({ getValue }) => {
                const value = getValue();
                return (
                    <>
                        <Table
                            responsive
                            size="sm"
                        >
                            <thead>
                                <tr>
                                    <th>Actes</th>
                                    <th>Remarques</th>
                                </tr>
                            </thead>
                            <tbody>
                                {value.map((verif) => {
                                    return (
                                        <tr key={verif.idHealthType}>
                                            <td>{verif.libelleHealthType}</td>
                                            <td>{nl2br(verif.remarquesCheck)}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </Table>
                    </>
                );
            },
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
                        {HabilitationService.habilitations['vehiculeHealth_modification'] ? (
                            <VehiculeMaintenancesRegulieresForm
                                idVehicule={idVehicule}
                                maintenance={row.original}
                                idVehiculeHealth={row.original.idVehiculeHealth}
                                maintenancesRegulieresAlertes={maintenancesRegulieresAlertes}
                                recharger={recharger}
                            />
                        ) : null}

                        {HabilitationService.habilitations['vehiculeHealth_suppression'] ? (
                            <IconButton
                                icon="trash"
                                size="sm"
                                variant="outline-danger"
                                className="me-1"
                                onClick={() => {
                                    handleShowDeleteModal(row.original.idVehiculeHealth);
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
    const [deleteModalIdVehiculeHealth, setDeleteModalIdVehiculeHealth] = useState();
    const [isLoading, setIsLoading] = useState(false);
    const handleCloseDeleteModal = () => {
        setDeleteModalIdVehiculeHealth();
        setShowDeleteModal(false);
        setIsLoading(false);
    };
    const handleShowDeleteModal = (id) => {
        setDeleteModalIdVehiculeHealth(id);
        setShowDeleteModal(true);
    };

    const supprimerEntree = async () => {
        try {
            setIsLoading(true);

            await Axios.post('/vehicules/deleteMaintenanceReguliere', {
                idVehiculeHealth: deleteModalIdVehiculeHealth,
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
                {maintenancesRegulieresAlertes.map((alerte) => {
                    return (
                        <SoftBadge
                            key={alerte.idHealthType}
                            className="fs--1 me-1 mb-1"
                            bg={alerte.isInAlert ? 'danger' : 'success'}
                        >
                            {alerte.libelleHealthType}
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
                <Modal.Body>{vehiculesHealthDelete}</Modal.Body>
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
                data={maintenancesRegulieres}
                topButtonShow={true}
                topButton={
                    <>
                        {HabilitationService.habilitations['vehiculeHealth_ajout'] ? (
                            <VehiculeMaintenancesRegulieresForm
                                idVehicule={idVehicule}
                                idVehiculeHealth={'0'}
                                maintenancesRegulieresAlertes={maintenancesRegulieresAlertes}
                                recharger={recharger}
                                buttonSize={'large'}
                            />
                        ) : (
                            ''
                        )}

                        {HabilitationService.habilitations['vehicules_modification'] ? (
                            <VehiculeMaintenancesRegulieresAlertes
                                idVehicule={idVehicule}
                                vehiculeNotification={vehiculeNotification}
                                maintenancesRegulieresAlertes={maintenancesRegulieresAlertes}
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

export default VehiculeMaintenancesRegulieres;
