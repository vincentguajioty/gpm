import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { Row, Col, Card, Alert, Modal, Button, Form } from 'react-bootstrap';
import FalconCloseButton from 'components/common/FalconCloseButton';
import PageHeader from 'components/common/PageHeader';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Select from 'react-select';

import ConfigurationService from 'services/configurationService';
import { Axios } from 'helpers/axios';

import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import {
    alerteBenevoleLots,
    alerteBenevoleVehicules,
    alerteBenevoleVHF,
} from 'helpers/yupValidationSchema';

/**
 * Page `/incidentPublic` : déclaration publique d'un incident sur un lot, un véhicule ou un équipement de
 * transmission (selon les modules ouverts au public). Chaque choix ouvre une modale : nom, adresse mail, élément
 * concerné, commentaire ; l'alerte est créée par `lots/createAlerte`, `vehicules/createAlerte` ou `vhf/createAlerte`.
 */
const DeclarationIncident = () => {
    const [incidentLotOk, setIncidentLotOk] = useState(false);
    const [incidentVehiculeOk, setIncidentVehiculeOk] = useState(false);
    const [incidentVHFOk, setIncidentVHFOk] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const [lots, setLots] = useState([]);
    const [vehicules, setVehicules] = useState([]);
    const [vhf, setVhf] = useState([]);

    const initListes = useCallback(async (estActif = () => true) => {
        try {
            let getFromDb = await Axios.get('/select/getLotsPublics');
            if (!estActif()) {
                return;
            }
            setLots(getFromDb.data);

            getFromDb = await Axios.get('/select/getVehiculesPublics');
            if (!estActif()) {
                return;
            }
            setVehicules(getFromDb.data);

            getFromDb = await Axios.get('/select/getVHFPublics');
            if (!estActif()) {
                return;
            }
            setVhf(getFromDb.data);
        } catch (error) {
            console.log(error);
        }
    }, []);

    useChargement(initListes);

    /* MODAL LOTS */
    const [showLotsModal, setShowLotsModal] = useState(false);
    const {
        register: registerLots,
        handleSubmit: handleSubmitLots,
        formState: { errors: errorsLots },
        setValue: setValueLots,
        reset: resetLots,
        control: controlLots,
    } = useForm({
        resolver: yupResolver(alerteBenevoleLots),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeursLots = useWatch({ control: controlLots });
    const handleCloseLotsModal = () => {
        setShowLotsModal(false);
        setIsLoading(false);
        resetLots();
    };
    const handleShowLotsModal = () => {
        setShowLotsModal(true);
        setIncidentLotOk(false);
    };
    const saveAlerteLot = async (data) => {
        try {
            setIsLoading(true);

            await Axios.post('/lots/createAlerte', {
                nomDeclarant: data.nomDeclarant,
                mailDeclarant: data.mailDeclarant,
                idLot: data.idLot,
                messageAlerteLot: data.messageAlerteLot,
            });

            setIsLoading(false);
            setIncidentLotOk(true);
            handleCloseLotsModal();
        } catch (error) {
            console.log(error);
        }
    };

    /* MODAL VEHICULES */
    const [showVehiculesModal, setShowVehiculesModal] = useState(false);
    const {
        register: registerVehicules,
        handleSubmit: handleSubmitVehicules,
        formState: { errors: errorsVehicules },
        setValue: setValueVehicules,
        reset: resetVehicules,
        control: controlVehicules,
    } = useForm({
        resolver: yupResolver(alerteBenevoleVehicules),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeursVehicules = useWatch({ control: controlVehicules });
    const handleCloseVehiculesModal = () => {
        setShowVehiculesModal(false);
        setIsLoading(false);
        resetVehicules();
    };
    const handleShowVehiculesModal = () => {
        setShowVehiculesModal(true);
        setIncidentVehiculeOk(false);
    };
    const saveAlerteVehicule = async (data) => {
        try {
            setIsLoading(true);

            await Axios.post('/vehicules/createAlerte', {
                nomDeclarant: data.nomDeclarant,
                mailDeclarant: data.mailDeclarant,
                idVehicule: data.idVehicule,
                messageAlerteVehicule: data.messageAlerteVehicule,
            });

            setIsLoading(false);
            setIncidentVehiculeOk(true);
            handleCloseVehiculesModal();
        } catch (error) {
            console.log(error);
        }
    };

    /* MODAL VHF */
    const [showVHFModal, setShowVHFModal] = useState(false);
    const {
        register: registerVHF,
        handleSubmit: handleSubmitVHF,
        formState: { errors: errorsVHF },
        setValue: setValueVHF,
        reset: resetVHF,
        control: controlVHF,
    } = useForm({
        resolver: yupResolver(alerteBenevoleVHF),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeursVHF = useWatch({ control: controlVHF });
    const handleCloseVHFModal = () => {
        setShowVHFModal(false);
        setIsLoading(false);
        resetVHF();
    };
    const handleShowVHFModal = () => {
        setShowVHFModal(true);
        setIncidentVHFOk(false);
    };
    const saveAlerteVHF = async (data) => {
        try {
            setIsLoading(true);

            await Axios.post('/vhf/createAlerte', {
                nomDeclarant: data.nomDeclarant,
                mailDeclarant: data.mailDeclarant,
                idVhfEquipement: data.idVhfEquipement,
                messageAlerteVHF: data.messageAlerteVHF,
            });

            setIsLoading(false);
            setIncidentVHFOk(true);
            handleCloseVHFModal();
        } catch (error) {
            console.log(error);
        }
    };

    return (
        <>
            <PageHeader
                preTitle="Espace public"
                title="Remonter un incident"
                className="mb-3"
            />

            <Modal
                show={showLotsModal}
                onHide={handleCloseLotsModal}
                backdrop="static"
                keyboard={false}
            >
                <Modal.Header>
                    <Modal.Title>Alerte sur un Lot Opérationnel</Modal.Title>
                    <FalconCloseButton onClick={handleCloseLotsModal} />
                </Modal.Header>
                <Modal.Body>
                    <Form onSubmit={handleSubmitLots(saveAlerteLot)}>
                        <Form.Group className="mb-3">
                            <Form.Label>Votre Nom/Prénom</Form.Label>
                            <Form.Control
                                size="sm"
                                type="text"
                                name="nomDeclarant"
                                id="nomDeclarant"
                                {...registerLots('nomDeclarant')}
                            />
                            <small className="text-danger">
                                {errorsLots.nomDeclarant?.message}
                            </small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Votre adresse email</Form.Label>
                            <Form.Control
                                size="sm"
                                type="text"
                                name="mailDeclarant"
                                id="mailDeclarant"
                                {...registerLots('mailDeclarant')}
                            />
                            <small className="text-danger">
                                {errorsLots.mailDeclarant?.message}
                            </small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Selectionner le lot qui pose problème</Form.Label>
                            <Select
                                id="idLot"
                                name="idLot"
                                size="sm"
                                classNamePrefix="react-select"
                                closeMenuOnSelect={true}
                                isClearable={true}
                                isSearchable={true}
                                isDisabled={isLoading}
                                placeholder="Aucun item selectionné"
                                options={lots}
                                value={lots.find((c) => c.value === valeursLots.idLot)}
                                onChange={(val) =>
                                    val != null
                                        ? setValueLots('idLot', val.value)
                                        : setValueLots('idLot', null)
                                }
                            />
                            <small className="text-danger">{errorsLots.idLot?.message}</small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Commentaires</Form.Label>
                            <Form.Control
                                size="sm"
                                as="textarea"
                                rows={5}
                                name="messageAlerteLot"
                                id="messageAlerteLot"
                                {...registerLots('messageAlerteLot')}
                            />
                            <small className="text-danger">
                                {errorsLots.messageAlerteLot?.message}
                            </small>
                        </Form.Group>
                        <div className="d-grid gap-2 mt-3">
                            <Button
                                variant="primary"
                                className="me-2 mb-1"
                                type="submit"
                                disabled={isLoading}
                            >
                                {isLoading ? 'Patientez...' : "Envoyer l'alerte"}
                            </Button>
                        </div>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        variant="secondary"
                        onClick={handleCloseLotsModal}
                    >
                        Annuler
                    </Button>
                </Modal.Footer>
            </Modal>

            <Modal
                show={showVehiculesModal}
                onHide={handleCloseVehiculesModal}
                backdrop="static"
                keyboard={false}
            >
                <Modal.Header>
                    <Modal.Title>Alerte sur un Véhicule</Modal.Title>
                    <FalconCloseButton onClick={handleCloseVehiculesModal} />
                </Modal.Header>
                <Modal.Body>
                    <Form onSubmit={handleSubmitVehicules(saveAlerteVehicule)}>
                        <Form.Group className="mb-3">
                            <Form.Label>Votre Nom/Prénom</Form.Label>
                            <Form.Control
                                size="sm"
                                type="text"
                                name="nomDeclarant"
                                id="nomDeclarant"
                                {...registerVehicules('nomDeclarant')}
                            />
                            <small className="text-danger">
                                {errorsVehicules.nomDeclarant?.message}
                            </small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Votre adresse email</Form.Label>
                            <Form.Control
                                size="sm"
                                type="text"
                                name="mailDeclarant"
                                id="mailDeclarant"
                                {...registerVehicules('mailDeclarant')}
                            />
                            <small className="text-danger">
                                {errorsVehicules.mailDeclarant?.message}
                            </small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Selectionner le véhicule qui pose problème</Form.Label>
                            <Select
                                id="idVehicule"
                                name="idVehicule"
                                size="sm"
                                classNamePrefix="react-select"
                                closeMenuOnSelect={true}
                                isClearable={true}
                                isSearchable={true}
                                isDisabled={isLoading}
                                placeholder="Aucun item selectionné"
                                options={vehicules}
                                value={vehicules.find(
                                    (c) => c.value === valeursVehicules.idVehicule,
                                )}
                                onChange={(val) =>
                                    val != null
                                        ? setValueVehicules('idVehicule', val.value)
                                        : setValueVehicules('idVehicule', null)
                                }
                            />
                            <small className="text-danger">
                                {errorsVehicules.idVehicule?.message}
                            </small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Commentaires</Form.Label>
                            <Form.Control
                                size="sm"
                                as="textarea"
                                rows={5}
                                name="messageAlerteVehicule"
                                id="messageAlerteVehicule"
                                {...registerVehicules('messageAlerteVehicule')}
                            />
                            <small className="text-danger">
                                {errorsVehicules.messageAlerteVehicule?.message}
                            </small>
                        </Form.Group>
                        <div className="d-grid gap-2 mt-3">
                            <Button
                                variant="primary"
                                className="me-2 mb-1"
                                type="submit"
                                disabled={isLoading}
                            >
                                {isLoading ? 'Patientez...' : "Envoyer l'alerte"}
                            </Button>
                        </div>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        variant="secondary"
                        onClick={handleCloseVehiculesModal}
                    >
                        Annuler
                    </Button>
                </Modal.Footer>
            </Modal>

            <Modal
                show={showVHFModal}
                onHide={handleCloseVHFModal}
                backdrop="static"
                keyboard={false}
            >
                <Modal.Header>
                    <Modal.Title>Alerte sur un équipement de transmission</Modal.Title>
                    <FalconCloseButton onClick={handleCloseVHFModal} />
                </Modal.Header>
                <Modal.Body>
                    <Form onSubmit={handleSubmitVHF(saveAlerteVHF)}>
                        <Form.Group className="mb-3">
                            <Form.Label>Votre Nom/Prénom</Form.Label>
                            <Form.Control
                                size="sm"
                                type="text"
                                name="nomDeclarant"
                                id="nomDeclarant"
                                {...registerVHF('nomDeclarant')}
                            />
                            <small className="text-danger">{errorsVHF.nomDeclarant?.message}</small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Votre adresse email</Form.Label>
                            <Form.Control
                                size="sm"
                                type="text"
                                name="mailDeclarant"
                                id="mailDeclarant"
                                {...registerVHF('mailDeclarant')}
                            />
                            <small className="text-danger">
                                {errorsVHF.mailDeclarant?.message}
                            </small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Selectionner l'équipement qui pose problème</Form.Label>
                            <Select
                                id="idVhfEquipement"
                                name="idVhfEquipement"
                                size="sm"
                                classNamePrefix="react-select"
                                closeMenuOnSelect={true}
                                isClearable={true}
                                isSearchable={true}
                                isDisabled={isLoading}
                                placeholder="Aucun item selectionné"
                                options={vhf}
                                value={vhf.find((c) => c.value === valeursVHF.idVhfEquipement)}
                                onChange={(val) =>
                                    val != null
                                        ? setValueVHF('idVhfEquipement', val.value)
                                        : setValueVHF('idVhfEquipement', null)
                                }
                            />
                            <small className="text-danger">
                                {errorsVHF.idVhfEquipement?.message}
                            </small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Commentaires</Form.Label>
                            <Form.Control
                                size="sm"
                                as="textarea"
                                rows={5}
                                name="messageAlerteVHF"
                                id="messageAlerteVHF"
                                {...registerVHF('messageAlerteVHF')}
                            />
                            <small className="text-danger">
                                {errorsVHF.messageAlerteVHF?.message}
                            </small>
                        </Form.Group>
                        <div className="d-grid gap-2 mt-3">
                            <Button
                                variant="primary"
                                className="me-2 mb-1"
                                type="submit"
                                disabled={isLoading}
                            >
                                {isLoading ? 'Patientez...' : "Envoyer l'alerte"}
                            </Button>
                        </div>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        variant="secondary"
                        onClick={handleCloseVHFModal}
                    >
                        Annuler
                    </Button>
                </Modal.Footer>
            </Modal>

            <Row className="justify-content-center text-center">
                {ConfigurationService.config['alertes_benevoles_lots'] ? (
                    <Col
                        lg={4}
                        className="mt-5 mb-2"
                    >
                        <Card
                            className="card-span"
                            onClick={handleShowLotsModal}
                        >
                            <div className="card-span-img">
                                <FontAwesomeIcon
                                    icon="briefcase-medical"
                                    className="text-warning fs-3"
                                />
                            </div>
                            <Card.Body className="pt-6 pb-4">
                                <h5>Incident sur un lot</h5>
                                {incidentLotOk ? (
                                    <Alert
                                        variant="success"
                                        className="mt-3"
                                    >
                                        Incident enregistré, merci pour votre remontée
                                    </Alert>
                                ) : null}
                            </Card.Body>
                        </Card>
                    </Col>
                ) : null}

                {ConfigurationService.config['alertes_benevoles_vehicules'] ? (
                    <Col
                        lg={4}
                        className="mt-5 mb-2"
                    >
                        <Card
                            className="card-span"
                            onClick={handleShowVehiculesModal}
                        >
                            <div className="card-span-img">
                                <FontAwesomeIcon
                                    icon="ambulance"
                                    className="text-warning fs-3"
                                />
                            </div>
                            <Card.Body className="pt-6 pb-4">
                                <h5>Incident sur un véhicule</h5>
                                {incidentVehiculeOk ? (
                                    <Alert
                                        variant="success"
                                        className="mt-3"
                                    >
                                        Incident enregistré, merci pour votre remontée
                                    </Alert>
                                ) : null}
                            </Card.Body>
                        </Card>
                    </Col>
                ) : null}

                {ConfigurationService.config['alertes_benevoles_vhf'] ? (
                    <Col
                        lg={4}
                        className="mt-5 mb-2"
                    >
                        <Card
                            className="card-span"
                            onClick={handleShowVHFModal}
                        >
                            <div className="card-span-img">
                                <FontAwesomeIcon
                                    icon="wifi"
                                    className="text-warning fs-3"
                                />
                            </div>
                            <Card.Body className="pt-6 pb-4">
                                <h5>Incident sur un équipement de transmission</h5>
                                {incidentVHFOk ? (
                                    <Alert
                                        variant="success"
                                        className="mt-3"
                                    >
                                        Incident enregistré, merci pour votre remontée
                                    </Alert>
                                ) : null}
                            </Card.Body>
                        </Card>
                    </Col>
                ) : null}
            </Row>
        </>
    );
};

export default DeclarationIncident;
