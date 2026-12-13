import { useState } from 'react';
import { Form, Table, Modal, Button, Alert } from 'react-bootstrap';
import IconButton from 'components/common/IconButton';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';

import { Axios } from 'helpers/axios';

/**
 * Bouton « Gérer les récurrences » et modale des alertes de désinfection : pour chaque type, alerte active ou non
 * et récurrence en jours (`vehicules/updateDesinfectionAlertes`).
 *
 * @param {object} props
 * @param {number|string} props.idVehicule Véhicule.
 * @param {boolean} props.vehiculeNotification Notifications activées sur le véhicule (sinon un avertissement est
 *        affiché dans la gestion des alertes).
 * @param {Array<object>} props.desinfectionsAlertes Récurrences actuelles.
 * @param {Function} props.recharger Recharge les données après un enregistrement.
 */
const VehiculeDesinfectionsAlertes = ({
    idVehicule,
    vehiculeNotification,
    desinfectionsAlertes,
    recharger,
}) => {
    const [showAlerteModal, setShowAlerteModal] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const handleCloseAlerteModal = () => {
        setShowAlerteModal(false);
        setIsLoading(false);
    };

    const [typesDesinfection, setTypesDesinfection] = useState([]);
    const handleShowAlerteModal = async () => {
        try {
            setShowAlerteModal(true);
            setIsLoading(true);

            let getData = await Axios.get('/select/getTypesDesinfections');
            for (const desinf of getData.data) {
                let selectedDesinf = desinfectionsAlertes.filter(
                    (oneAlerte) => oneAlerte.idVehiculesDesinfectionsType == desinf.value,
                );
                if (selectedDesinf.length > 0) {
                    desinf.frequenceDesinfection = selectedDesinf[0].frequenceDesinfection;
                } else {
                    desinf.frequenceDesinfection = null;
                }
            }

            setTypesDesinfection(getData.data);

            setIsLoading(false);
        } catch (error) {
            console.log(error);
        }
    };

    const enregistrerRecurrences = async () => {
        try {
            setIsLoading(true);

            await Axios.post('/vehicules/updateDesinfectionAlertes', {
                idVehicule: idVehicule,
                typesDesinfection: typesDesinfection,
            });

            recharger();
            handleCloseAlerteModal();
            setIsLoading(false);
        } catch (e) {
            console.log(e);
        }
    };

    const updateFrequenceDesinfection = (index, frequenceDesinfection) => {
        const newState = typesDesinfection.map((desinf, i) => {
            if (i === index) {
                return { ...desinf, frequenceDesinfection: frequenceDesinfection };
            } else {
                return desinf;
            }
        });
        setTypesDesinfection(newState);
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
                        Gestion des alertes et récurrences pour les désinfections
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
                                    <th>Désinfection</th>
                                    <th>Alerte active</th>
                                    <th>Jours de récurrence</th>
                                </tr>
                            </thead>
                            <tbody>
                                {typesDesinfection.map((type, i) => {
                                    return (
                                        <tr key={type.value}>
                                            <td>{type.label}</td>
                                            <td>
                                                {type.frequenceDesinfection > 0 ? (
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
                                                    name="frequenceDesinfection"
                                                    id="frequenceDesinfection"
                                                    value={type.frequenceDesinfection}
                                                    onChange={(e) => {
                                                        updateFrequenceDesinfection(
                                                            i,
                                                            e.target.value,
                                                        );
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

export default VehiculeDesinfectionsAlertes;
