import { useState } from 'react';
import { Form, Table, Modal, Button, Alert } from 'react-bootstrap';
import IconButton from 'components/common/IconButton';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';

import { Axios } from 'helpers/axios';

/**
 * Bouton « Gérer les récurrences » et modale des alertes de maintenance régulière : pour chaque type, alerte
 * active ou non et récurrence en jours (`vehicules/updateMaintenanceReguliereAlertes`).
 *
 * @param {object} props
 * @param {number|string} props.idVehicule Véhicule.
 * @param {boolean} props.vehiculeNotification Notifications activées sur le véhicule (sinon un avertissement est
 *        affiché dans la gestion des alertes).
 * @param {Array<object>} props.maintenancesRegulieresAlertes Récurrences actuelles.
 * @param {Function} props.recharger Recharge les données après un enregistrement.
 */
const VehiculeMaintenancesRegulieresAlertes = ({
    idVehicule,
    vehiculeNotification,
    maintenancesRegulieresAlertes,
    recharger,
}) => {
    const [showAlerteModal, setShowAlerteModal] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const handleCloseAlerteModal = () => {
        setShowAlerteModal(false);
        setIsLoading(false);
    };

    const [typesMaintenance, setTypesMaintenance] = useState([]);
    const handleShowAlerteModal = async () => {
        try {
            setShowAlerteModal(true);
            setIsLoading(true);

            let getData = await Axios.get('/select/getTypesMaintenancesRegulieresVehicules');
            for (const mnt of getData.data) {
                let selectedMnt = maintenancesRegulieresAlertes.filter(
                    (oneAlerte) => oneAlerte.idHealthType == mnt.value,
                );
                if (selectedMnt.length > 0) {
                    mnt.frequenceHealth = selectedMnt[0].frequenceHealth;
                } else {
                    mnt.frequenceHealth = null;
                }
            }

            setTypesMaintenance(getData.data);

            setIsLoading(false);
        } catch (error) {
            console.log(error);
        }
    };

    const enregistrerRecurrences = async () => {
        try {
            setIsLoading(true);

            await Axios.post('/vehicules/updateMaintenanceReguliereAlertes', {
                idVehicule: idVehicule,
                typesMaintenance: typesMaintenance,
            });

            recharger();
            handleCloseAlerteModal();
            setIsLoading(false);
        } catch (e) {
            console.log(e);
        }
    };

    const updateFrequenceHealth = (index, frequenceHealth) => {
        const newState = typesMaintenance.map((mnt, i) => {
            if (i === index) {
                return { ...mnt, frequenceHealth: frequenceHealth };
            } else {
                return mnt;
            }
        });
        setTypesMaintenance(newState);
    };

    return (
        <>
            <IconButton
                icon="bell"
                size="sm"
                variant="outline-info"
                onClick={handleShowAlerteModal}
            >
                Gérer les récurrences
            </IconButton>

            <Modal
                show={showAlerteModal}
                onHide={handleCloseAlerteModal}
                size="lg"
                backdrop="static"
                keyboard={false}
            >
                <Modal.Header closeButton>
                    <Modal.Title>
                        Gestion des alertes et récurrences pour les maintenances régulières
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {!vehiculeNotification ? (
                        <Alert variant="warning">
                            Les notifications sont désactivées dans les propriétés du véhicule !
                        </Alert>
                    ) : null}
                    {isLoading ? (
                        <LoaderInfiniteLoop />
                    ) : (
                        <Table
                            size="sm"
                            responsive
                        >
                            <thead>
                                <tr>
                                    <th>Maintenance</th>
                                    <th>Alerte active</th>
                                    <th>Jours de récurrence</th>
                                </tr>
                            </thead>
                            <tbody>
                                {typesMaintenance.map((type, i) => {
                                    return (
                                        <tr key={type.value}>
                                            <td>{type.label}</td>
                                            <td>
                                                {type.frequenceHealth > 0 ? (
                                                    vehiculeNotification ? (
                                                        <FontAwesomeIcon icon="bell" />
                                                    ) : (
                                                        <FontAwesomeIcon icon="bell-slash" />
                                                    )
                                                ) : null}
                                            </td>
                                            <td>
                                                <Form.Control
                                                    size="sm"
                                                    type="number"
                                                    min="0"
                                                    name="frequenceHealth"
                                                    id="frequenceHealth"
                                                    value={type.frequenceHealth}
                                                    onChange={(e) => {
                                                        updateFrequenceHealth(i, e.target.value);
                                                    }}
                                                />
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </Table>
                    )}
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        variant="secondary"
                        onClick={handleCloseAlerteModal}
                    >
                        Annuler
                    </Button>
                    <Button
                        variant="primary"
                        onClick={enregistrerRecurrences}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Patientez...' : 'Enregistrer'}
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default VehiculeMaintenancesRegulieresAlertes;
