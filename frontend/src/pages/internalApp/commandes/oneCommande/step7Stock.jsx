import { useState, Fragment } from 'react';
import { Button, Form, Modal } from 'react-bootstrap';
import FalconCloseButton from 'components/common/FalconCloseButton';
import GPMtable from 'components/gpmTable/gpmTable';
import IconButton from 'components/common/IconButton';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Select from 'react-select';

import { Axios } from 'helpers/axios';
import HabilitationService from 'services/habilitationsService';

import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import {
    commandeStep7StockCheckOPE,
    commandeStep7StockCheckTEN,
    commandeStep7StockCheckVEH,
    commandeStep7StockCheckVHF,
} from 'helpers/yupValidationSchema';

import DatePicker from 'react-datepicker';
import { registerLocale, setDefaultLocale } from 'react-datepicker';
import fr from 'date-fns/locale/fr';
registerLocale('fr', fr);
setDefaultLocale('fr');

/**
 * Étape 7, intégration au stock : chaque article reçu est transféré vers une réserve opérationnelle, une réserve
 * véhicules, une réserve transmissions ou le stock des tenues (`transferts/enregistrerTransfert*`, avec péremption le
 * cas échéant), ou marqué intégré manuellement (`commandes/transfertManuel`) ; puis « Clôturer la commande »
 * (`commandes/cloreCommande`).
 *
 * @param {object} props
 * @param {number|string} props.idCommande Commande.
 * @param {object} props.commande Commande chargée (`detailsCommande`, `materiels`, `documents`, `timeLine`…).
 * @param {boolean} props.forceReadOnly Lecture seule (étape dépassée, ou utilisateur sans rôle à cette étape).
 * @param {Function} props.recharger Recharge la page après un enregistrement.
 */
const OneCommandeStep7Stock = ({ idCommande, commande, forceReadOnly, recharger }) => {
    let okToClose =
        commande.verificationContraintes.possiblesMovesTo.filter((move) => move.idEtat == 7)[0]
            ?.passagePossible && !forceReadOnly;
    const [isLoading, setIsLoading] = useState(false);

    const colonnes = [
        {
            accessorKey: 'libelleMateriel',
            header: 'Matériel',
        },
        {
            accessorKey: 'referenceProduitFournisseur',
            header: 'Référence',
        },
        {
            accessorKey: 'quantiteCommande',
            header: 'Intégrer au stock',
            isHidden: forceReadOnly,
            cell: ({ row }) => {
                return (
                    <>
                        {!forceReadOnly &&
                        row.original.modules_ope &&
                        HabilitationService.habilitations.reserve_cmdVersReserve &&
                        row.original.idMaterielCatalogue != null ? (
                            <IconButton
                                icon={
                                    row.original.idMaterielCatalogue == null ||
                                    row.original.quantiteAtransferer == 0
                                        ? 'check'
                                        : 'forward'
                                }
                                size="sm"
                                variant="outline-success"
                                className="me-1"
                                disabled={
                                    row.original.idMaterielCatalogue == null ||
                                    row.original.quantiteAtransferer == 0
                                }
                                onClick={() => {
                                    handleShowReserveTransfertModalOPE(
                                        row.original.idCommandeMateriel,
                                    );
                                }}
                            >
                                {row.original.quantiteCommande - row.original.quantiteAtransferer} /{' '}
                                {row.original.quantiteCommande} intégrés
                            </IconButton>
                        ) : null}

                        {!forceReadOnly &&
                        row.original.modules_vehicules &&
                        HabilitationService.habilitations.reserve_cmdVersReserve &&
                        row.original.idMaterielCatalogue != null ? (
                            <IconButton
                                icon={
                                    row.original.idMaterielCatalogue == null ||
                                    row.original.quantiteAtransferer == 0
                                        ? 'check'
                                        : 'forward'
                                }
                                size="sm"
                                variant="outline-success"
                                className="me-1"
                                disabled={
                                    row.original.idMaterielCatalogue == null ||
                                    row.original.quantiteAtransferer == 0
                                }
                                onClick={() => {
                                    handleShowReserveTransfertModalVEH(
                                        row.original.idCommandeMateriel,
                                    );
                                }}
                            >
                                {row.original.quantiteCommande - row.original.quantiteAtransferer} /{' '}
                                {row.original.quantiteCommande} intégrés
                            </IconButton>
                        ) : null}

                        {!forceReadOnly &&
                        row.original.modules_tenues &&
                        HabilitationService.habilitations.reserve_cmdVersReserve &&
                        row.original.idMaterielCatalogue != null ? (
                            <IconButton
                                icon={
                                    row.original.idMaterielCatalogue == null ||
                                    row.original.quantiteAtransferer == 0
                                        ? 'check'
                                        : 'forward'
                                }
                                size="sm"
                                variant="outline-success"
                                className="me-1"
                                disabled={
                                    row.original.idMaterielCatalogue == null ||
                                    row.original.quantiteAtransferer == 0
                                }
                                onClick={() => {
                                    handleShowReserveTransfertModalTEN(
                                        row.original.idCommandeMateriel,
                                    );
                                }}
                            >
                                {row.original.quantiteCommande - row.original.quantiteAtransferer} /{' '}
                                {row.original.quantiteCommande} intégrés
                            </IconButton>
                        ) : null}

                        {!forceReadOnly &&
                        row.original.modules_vhf &&
                        HabilitationService.habilitations.reserve_cmdVersReserve &&
                        row.original.idMaterielCatalogue != null ? (
                            <IconButton
                                icon={
                                    row.original.idMaterielCatalogue == null ||
                                    row.original.quantiteAtransferer == 0
                                        ? 'check'
                                        : 'forward'
                                }
                                size="sm"
                                variant="outline-success"
                                className="me-1"
                                disabled={
                                    row.original.idMaterielCatalogue == null ||
                                    row.original.quantiteAtransferer == 0
                                }
                                onClick={() => {
                                    handleShowReserveTransfertModalVHF(
                                        row.original.idCommandeMateriel,
                                    );
                                }}
                            >
                                {row.original.quantiteCommande - row.original.quantiteAtransferer} /{' '}
                                {row.original.quantiteCommande} intégrés
                            </IconButton>
                        ) : null}

                        {!forceReadOnly &&
                        HabilitationService.habilitations.reserve_cmdVersReserve &&
                        row.original.quantiteAtransferer > 0 ? (
                            <IconButton
                                icon="hand-holding-medical"
                                size="sm"
                                variant="outline-warning"
                                className="me-1"
                                onClick={() => {
                                    handleShowManualTransfertModal(row.original.idCommandeMateriel);
                                }}
                            />
                        ) : null}
                    </>
                );
            },
        },
    ];

    /* Modal transfert manuel */
    const [showManualTransfertModal, setShowManualTransfertModal] = useState(false);
    const [manualTransfertModalIdCommandeMateriel, setManualTransfertModalIdCommandeMateriel] =
        useState();

    const handleCloseManualTransfertModal = () => {
        setManualTransfertModalIdCommandeMateriel();
        setShowManualTransfertModal(false);
        setIsLoading(false);
    };
    const handleShowManualTransfertModal = (id) => {
        setManualTransfertModalIdCommandeMateriel(id);
        setShowManualTransfertModal(true);
    };

    const transfertManuel = async () => {
        try {
            setIsLoading(true);

            await Axios.post('/commandes/transfertManuel', {
                idCommandeMateriel: manualTransfertModalIdCommandeMateriel,
                idCommande: idCommande,
            });

            recharger();
            handleCloseManualTransfertModal();
            setIsLoading(false);
        } catch (e) {
            console.log(e);
        }
    };

    /* Commun aux modal de transfert */
    const [reserveTransfertModalIdCommandeMateriel, setReserveTransfertModalIdCommandeMateriel] =
        useState();
    const [reserves, setReserves] = useState([]);

    /* Modal transfert vers réserve OPE */
    const {
        register: registerOPE,
        handleSubmit: handleSubmitOPE,
        formState: { errors: errorsOPE },
        setValue: setValueOPE,
        reset: resetOPE,
        control: controlOPE,
    } = useForm({
        resolver: yupResolver(commandeStep7StockCheckOPE),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeursOPE = useWatch({ control: controlOPE });
    const [showReserveTransfertModalOPE, setShowReserveTransfertModalOPE] = useState(false);

    const handleCloseReserveTransfertModalOPE = () => {
        setReserveTransfertModalIdCommandeMateriel();
        setShowReserveTransfertModalOPE(false);
        setIsLoading(false);
        resetOPE();
        setReserves([]);
    };

    const handleShowReserveTransfertModalOPE = async (id) => {
        try {
            setReserveTransfertModalIdCommandeMateriel(id);
            setShowReserveTransfertModalOPE(true);
            setIsLoading(true);

            let oneElement = commande.materiels.filter((item) => item.idCommandeMateriel == id)[0];

            let getData = await Axios.post('/transferts/getReservesOpeForOneIntegration', {
                idMaterielCatalogue: oneElement.idMaterielCatalogue,
            });
            setReserves(getData.data);
            setValueOPE('resteATransferer', oneElement.quantiteAtransferer);
            setValueOPE('qttTransfert', oneElement.quantiteAtransferer);

            setIsLoading(false);
        } catch (error) {
            console.log(error);
        }
    };

    const enregistrerTransfertOPE = async (data) => {
        try {
            setIsLoading(true);

            await Axios.post('/transferts/enregistrerTransfertOPE', {
                idCommandeMateriel: reserveTransfertModalIdCommandeMateriel,
                idCommande: idCommande,
                idReserveElement: data.idReserveElement,
                qttTransfert: data.qttTransfert,
                peremptionCmd: data.peremptionCmd,
            });

            recharger();
            handleCloseReserveTransfertModalOPE();
            setIsLoading(false);
        } catch (error) {
            console.log(error);
        }
    };

    /* Modal transfert vers réserve TENUES */
    const {
        register: registerTEN,
        handleSubmit: handleSubmitTEN,
        formState: { errors: errorsTEN },
        setValue: setValueTEN,
        reset: resetTEN,
        control: controlTEN,
    } = useForm({
        resolver: yupResolver(commandeStep7StockCheckTEN),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeursTEN = useWatch({ control: controlTEN });
    const [showReserveTransfertModalTEN, setShowReserveTransfertModalTEN] = useState(false);

    const handleCloseReserveTransfertModalTEN = () => {
        setReserveTransfertModalIdCommandeMateriel();
        setShowReserveTransfertModalTEN(false);
        setIsLoading(false);
        resetTEN();
        setReserves([]);
    };

    const handleShowReserveTransfertModalTEN = async (id) => {
        try {
            setReserveTransfertModalIdCommandeMateriel(id);
            setShowReserveTransfertModalTEN(true);
            setIsLoading(true);

            let oneElement = commande.materiels.filter((item) => item.idCommandeMateriel == id)[0];

            let getData = await Axios.post('/transferts/getReservesTenForOneIntegration', {
                idMaterielCatalogue: oneElement.idMaterielCatalogue,
            });
            setReserves(getData.data);
            setValueTEN('resteATransferer', oneElement.quantiteAtransferer);
            setValueTEN('qttTransfert', oneElement.quantiteAtransferer);

            setIsLoading(false);
        } catch (error) {
            console.log(error);
        }
    };

    const enregistrerTransfertTEN = async (data) => {
        try {
            setIsLoading(true);

            await Axios.post('/transferts/enregistrerTransfertTEN', {
                idCommandeMateriel: reserveTransfertModalIdCommandeMateriel,
                idCommande: idCommande,
                idCatalogueTenue: data.idCatalogueTenue,
                qttTransfert: data.qttTransfert,
                peremptionCmd: data.peremptionCmd,
            });

            recharger();
            handleCloseReserveTransfertModalTEN();
            setIsLoading(false);
        } catch (error) {
            console.log(error);
        }
    };

    /* Modal transfert vers réserve VEHICULES STOCK */
    const {
        register: registerVEH,
        handleSubmit: handleSubmitVEH,
        formState: { errors: errorsVEH },
        setValue: setValueVEH,
        reset: resetVEH,
        control: controlVEH,
    } = useForm({
        resolver: yupResolver(commandeStep7StockCheckVEH),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeursVEH = useWatch({ control: controlVEH });
    const [showReserveTransfertModalVEH, setShowReserveTransfertModalVEH] = useState(false);

    const handleCloseReserveTransfertModalVEH = () => {
        setReserveTransfertModalIdCommandeMateriel();
        setShowReserveTransfertModalVEH(false);
        setIsLoading(false);
        resetVEH();
        setReserves([]);
    };

    const handleShowReserveTransfertModalVEH = async (id) => {
        try {
            setReserveTransfertModalIdCommandeMateriel(id);
            setShowReserveTransfertModalVEH(true);
            setIsLoading(true);

            let oneElement = commande.materiels.filter((item) => item.idCommandeMateriel == id)[0];

            let getData = await Axios.post('/transferts/getReservesVehiculesForOneIntegration', {
                idMaterielCatalogue: oneElement.idMaterielCatalogue,
            });
            setReserves(getData.data);
            setValueVEH('resteATransferer', oneElement.quantiteAtransferer);
            setValueVEH('qttTransfert', oneElement.quantiteAtransferer);

            setIsLoading(false);
        } catch (error) {
            console.log(error);
        }
    };

    const enregistrerTransfertVEH = async (data) => {
        try {
            setIsLoading(true);

            await Axios.post('/transferts/enregistrerTransfertVehicules', {
                idCommandeMateriel: reserveTransfertModalIdCommandeMateriel,
                idCommande: idCommande,
                idVehiculesStock: data.idVehiculesStock,
                qttTransfert: data.qttTransfert,
                peremptionCmd: data.peremptionCmd,
            });

            recharger();
            handleCloseReserveTransfertModalVEH();
            setIsLoading(false);
        } catch (error) {
            console.log(error);
        }
    };

    /* Modal transfert vers réserve VHF STOCK */
    const {
        register: registerVHF,
        handleSubmit: handleSubmitVHF,
        formState: { errors: errorsVHF },
        setValue: setValueVHF,
        reset: resetVHF,
        control: controlVHF,
    } = useForm({
        resolver: yupResolver(commandeStep7StockCheckVHF),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeursVHF = useWatch({ control: controlVHF });
    const [showReserveTransfertModalVHF, setShowReserveTransfertModalVHF] = useState(false);

    const handleCloseReserveTransfertModalVHF = () => {
        setReserveTransfertModalIdCommandeMateriel();
        setShowReserveTransfertModalVHF(false);
        setIsLoading(false);
        resetVHF();
        setReserves([]);
    };

    const handleShowReserveTransfertModalVHF = async (id) => {
        try {
            setReserveTransfertModalIdCommandeMateriel(id);
            setShowReserveTransfertModalVHF(true);
            setIsLoading(true);

            let oneElement = commande.materiels.filter((item) => item.idCommandeMateriel == id)[0];

            let getData = await Axios.post('/transferts/getReservesVhfForOneIntegration', {
                idMaterielCatalogue: oneElement.idMaterielCatalogue,
            });
            setReserves(getData.data);
            setValueVHF('resteATransferer', oneElement.quantiteAtransferer);
            setValueVHF('qttTransfert', oneElement.quantiteAtransferer);

            setIsLoading(false);
        } catch (error) {
            console.log(error);
        }
    };

    const enregistrerTransfertVHF = async (data) => {
        try {
            setIsLoading(true);

            await Axios.post('/transferts/enregistrerTransfertVhf', {
                idCommandeMateriel: reserveTransfertModalIdCommandeMateriel,
                idCommande: idCommande,
                idVhfStock: data.idVhfStock,
                qttTransfert: data.qttTransfert,
                peremptionCmd: data.peremptionCmd,
            });

            recharger();
            handleCloseReserveTransfertModalVHF();
            setIsLoading(false);
        } catch (error) {
            console.log(error);
        }
    };

    /* Clore */
    const cloreCommande = async () => {
        try {
            await Axios.post('/commandes/cloreCommande', {
                idCommande: idCommande,
            });
            recharger();
        } catch (error) {
            console.log(error);
        }
    };

    return (
        <>
            <Modal
                show={showManualTransfertModal}
                onHide={handleCloseManualTransfertModal}
                backdrop="static"
                keyboard={false}
            >
                <Modal.Header>
                    <Modal.Title>Intégration manuelle</Modal.Title>
                    <FalconCloseButton onClick={handleCloseManualTransfertModal} />
                </Modal.Header>
                <Modal.Body>
                    Confirmez vous avoir bien intégré ce matériel manuellement dans une réserve et
                    avoir mis à jour le stock dans {window.__ENV__.APP_NAME} ? Ou alors confirmez
                    vous que l'intégration de ce matériel n'est pas possible car absent de toute
                    réserve ?
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        variant="secondary"
                        onClick={handleCloseManualTransfertModal}
                    >
                        Annuler
                    </Button>
                    <Button
                        variant="success"
                        onClick={transfertManuel}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Patientez...' : 'Je confirme'}
                    </Button>
                </Modal.Footer>
            </Modal>

            <Modal
                show={showReserveTransfertModalOPE}
                onHide={handleCloseReserveTransfertModalOPE}
                backdrop="static"
                keyboard={false}
            >
                <Modal.Header>
                    <Modal.Title>Intégration à une réserve opé</Modal.Title>
                    <FalconCloseButton onClick={handleCloseReserveTransfertModalOPE} />
                </Modal.Header>
                <Modal.Body>
                    <Form onSubmit={handleSubmitOPE(enregistrerTransfertOPE)}>
                        <Form.Group className="mb-3">
                            <Form.Label>Réserve à approvisionner:</Form.Label>
                            <Select
                                id="idReserveElement"
                                name="idReserveElement"
                                size="sm"
                                classNamePrefix="react-select"
                                closeMenuOnSelect={true}
                                isClearable={true}
                                isSearchable={true}
                                placeholder="Aucun élément selectionné"
                                options={reserves}
                                isOptionDisabled={(option) => option.inventaireEnCours}
                                value={reserves.find(
                                    (c) => c.value === valeursOPE.idReserveElement,
                                )}
                                onChange={(val) =>
                                    val != null
                                        ? setValueOPE('idReserveElement', val.value)
                                        : setValueOPE('idReserveElement', null)
                                }
                            />
                            <small className="text-danger">
                                {errorsOPE.idReserveElement?.message}
                            </small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>
                                Quantité à transférer (max: {valeursOPE.resteATransferer})
                            </Form.Label>
                            <Form.Control
                                className="mb-1"
                                size="sm"
                                name="qttTransfert"
                                id="qttTransfert"
                                type="number"
                                min={1}
                                max={valeursOPE.resteATransferer}
                                step="1"
                                {...registerOPE('qttTransfert')}
                            />
                            <small className="text-danger">{errorsOPE.qttTransfert?.message}</small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Le matériel reçu a une date de péremption ?</Form.Label>
                            <DatePicker
                                selected={valeursOPE.peremptionCmd}
                                onChange={(date) => setValueOPE('peremptionCmd', date)}
                                formatWeekDay={(day) => day.slice(0, 3)}
                                className="form-control"
                                placeholderText="Choisir une date"
                                dateFormat="dd/MM/yyyy"
                                fixedHeight
                                locale="fr"
                            />
                            <small className="text-danger">
                                {errorsOPE.peremptionCmd?.message}
                            </small>
                        </Form.Group>
                        <div className="d-grid gap-2 mt-3">
                            <Button
                                variant="success"
                                className="me-2 mb-1"
                                type="submit"
                                disabled={isLoading}
                            >
                                {isLoading ? 'Patientez...' : 'Intégrer'}
                            </Button>
                        </div>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        variant="secondary"
                        onClick={handleCloseReserveTransfertModalOPE}
                    >
                        Annuler
                    </Button>
                </Modal.Footer>
            </Modal>

            <Modal
                show={showReserveTransfertModalVEH}
                onHide={handleCloseReserveTransfertModalVEH}
                backdrop="static"
                keyboard={false}
            >
                <Modal.Header>
                    <Modal.Title>Intégration à une réserve véhicules</Modal.Title>
                    <FalconCloseButton onClick={handleCloseReserveTransfertModalVEH} />
                </Modal.Header>
                <Modal.Body>
                    <Form onSubmit={handleSubmitVEH(enregistrerTransfertVEH)}>
                        <Form.Group className="mb-3">
                            <Form.Label>Réserve à approvisionner:</Form.Label>
                            <Select
                                id="idVehiculesStock"
                                name="idVehiculesStock"
                                size="sm"
                                classNamePrefix="react-select"
                                closeMenuOnSelect={true}
                                isClearable={true}
                                isSearchable={true}
                                placeholder="Aucun élément selectionné"
                                options={reserves}
                                value={reserves.find(
                                    (c) => c.value === valeursVEH.idVehiculesStock,
                                )}
                                onChange={(val) =>
                                    val != null
                                        ? setValueVEH('idVehiculesStock', val.value)
                                        : setValueVEH('idVehiculesStock', null)
                                }
                            />
                            <small className="text-danger">
                                {errorsVEH.idVehiculesStock?.message}
                            </small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>
                                Quantité à transférer (max: {valeursVEH.resteATransferer})
                            </Form.Label>
                            <Form.Control
                                className="mb-1"
                                size="sm"
                                name="qttTransfert"
                                id="qttTransfert"
                                type="number"
                                min={1}
                                max={valeursVEH.resteATransferer}
                                step="1"
                                {...registerVEH('qttTransfert')}
                            />
                            <small className="text-danger">{errorsVEH.qttTransfert?.message}</small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Le matériel reçu a une date de péremption ?</Form.Label>
                            <DatePicker
                                selected={valeursVEH.peremptionCmd}
                                onChange={(date) => setValueVEH('peremptionCmd', date)}
                                formatWeekDay={(day) => day.slice(0, 3)}
                                className="form-control"
                                placeholderText="Choisir une date"
                                dateFormat="dd/MM/yyyy"
                                fixedHeight
                                locale="fr"
                            />
                            <small className="text-danger">
                                {errorsVEH.peremptionCmd?.message}
                            </small>
                        </Form.Group>
                        <div className="d-grid gap-2 mt-3">
                            <Button
                                variant="success"
                                className="me-2 mb-1"
                                type="submit"
                                disabled={isLoading}
                            >
                                {isLoading ? 'Patientez...' : 'Intégrer'}
                            </Button>
                        </div>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        variant="secondary"
                        onClick={handleCloseReserveTransfertModalVEH}
                    >
                        Annuler
                    </Button>
                </Modal.Footer>
            </Modal>

            <Modal
                show={showReserveTransfertModalVHF}
                onHide={handleCloseReserveTransfertModalVHF}
                backdrop="static"
                keyboard={false}
            >
                <Modal.Header>
                    <Modal.Title>Intégration à une réserve transmissions</Modal.Title>
                    <FalconCloseButton onClick={handleCloseReserveTransfertModalVHF} />
                </Modal.Header>
                <Modal.Body>
                    <Form onSubmit={handleSubmitVHF(enregistrerTransfertVHF)}>
                        <Form.Group className="mb-3">
                            <Form.Label>Réserve à approvisionner:</Form.Label>
                            <Select
                                id="idVhfStock"
                                name="idVhfStock"
                                size="sm"
                                classNamePrefix="react-select"
                                closeMenuOnSelect={true}
                                isClearable={true}
                                isSearchable={true}
                                placeholder="Aucun élément selectionné"
                                options={reserves}
                                value={reserves.find((c) => c.value === valeursVHF.idVhfStock)}
                                onChange={(val) =>
                                    val != null
                                        ? setValueVHF('idVhfStock', val.value)
                                        : setValueVHF('idVhfStock', null)
                                }
                            />
                            <small className="text-danger">{errorsVHF.idVhfStock?.message}</small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>
                                Quantité à transférer (max: {valeursVHF.resteATransferer})
                            </Form.Label>
                            <Form.Control
                                className="mb-1"
                                size="sm"
                                name="qttTransfert"
                                id="qttTransfert"
                                type="number"
                                min={1}
                                max={valeursVHF.resteATransferer}
                                step="1"
                                {...registerVHF('qttTransfert')}
                            />
                            <small className="text-danger">{errorsVHF.qttTransfert?.message}</small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Le matériel reçu a une date de péremption ?</Form.Label>
                            <DatePicker
                                selected={valeursVHF.peremptionCmd}
                                onChange={(date) => setValueVHF('peremptionCmd', date)}
                                formatWeekDay={(day) => day.slice(0, 3)}
                                className="form-control"
                                placeholderText="Choisir une date"
                                dateFormat="dd/MM/yyyy"
                                fixedHeight
                                locale="fr"
                            />
                            <small className="text-danger">
                                {errorsVHF.peremptionCmd?.message}
                            </small>
                        </Form.Group>
                        <div className="d-grid gap-2 mt-3">
                            <Button
                                variant="success"
                                className="me-2 mb-1"
                                type="submit"
                                disabled={isLoading}
                            >
                                {isLoading ? 'Patientez...' : 'Intégrer'}
                            </Button>
                        </div>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        variant="secondary"
                        onClick={handleCloseReserveTransfertModalVHF}
                    >
                        Annuler
                    </Button>
                </Modal.Footer>
            </Modal>

            <Modal
                show={showReserveTransfertModalTEN}
                onHide={handleCloseReserveTransfertModalTEN}
                backdrop="static"
                keyboard={false}
            >
                <Modal.Header>
                    <Modal.Title>Intégration au stock des tenues</Modal.Title>
                    <FalconCloseButton onClick={handleCloseReserveTransfertModalTEN} />
                </Modal.Header>
                <Modal.Body>
                    <Form onSubmit={handleSubmitTEN(enregistrerTransfertTEN)}>
                        <Form.Group className="mb-3">
                            <Form.Label>Element à approvisionner:</Form.Label>
                            <Select
                                id="idCatalogueTenue"
                                name="idCatalogueTenue"
                                size="sm"
                                classNamePrefix="react-select"
                                closeMenuOnSelect={true}
                                isClearable={true}
                                isSearchable={true}
                                placeholder="Aucun élément selectionné"
                                options={reserves}
                                isOptionDisabled={(option) => option.inventaireEnCours}
                                value={reserves.find(
                                    (c) => c.value === valeursTEN.idCatalogueTenue,
                                )}
                                onChange={(val) =>
                                    val != null
                                        ? setValueTEN('idCatalogueTenue', val.value)
                                        : setValueTEN('idCatalogueTenue', null)
                                }
                            />
                            <small className="text-danger">
                                {errorsTEN.idCatalogueTenue?.message}
                            </small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>
                                Quantité à transférer (max: {valeursTEN.resteATransferer})
                            </Form.Label>
                            <Form.Control
                                className="mb-1"
                                size="sm"
                                name="qttTransfert"
                                id="qttTransfert"
                                type="number"
                                min={1}
                                max={valeursTEN.resteATransferer}
                                step="1"
                                {...registerTEN('qttTransfert')}
                            />
                            <small className="text-danger">{errorsTEN.qttTransfert?.message}</small>
                        </Form.Group>
                        <div className="d-grid gap-2 mt-3">
                            <Button
                                variant="success"
                                className="me-2 mb-1"
                                type="submit"
                                disabled={isLoading}
                            >
                                {isLoading ? 'Patientez...' : 'Intégrer'}
                            </Button>
                        </div>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        variant="secondary"
                        onClick={handleCloseReserveTransfertModalTEN}
                    >
                        Annuler
                    </Button>
                </Modal.Footer>
            </Modal>

            <div className="mt-2 mb-2">
                <GPMtable
                    columns={colonnes}
                    data={commande.materiels}
                    topButtonShow={false}
                />

                {commande.detailsCommande.idEtat == 5 ? (
                    <>
                        <hr />
                        <center className="mt-2">
                            <IconButton
                                disabled={!okToClose}
                                icon="forward"
                                variant={okToClose ? 'success' : 'outline-success'}
                                onClick={cloreCommande}
                            >
                                Clôturer la commande
                            </IconButton>
                            <p>
                                <small>
                                    <u>Critères à respecter pour clore:</u>
                                    <br />
                                    {commande.verificationContraintes.contraintes
                                        .filter((ctr) => ctr.idEtatFinal == 7)
                                        .map((ctr) => {
                                            return (
                                                <Fragment key={ctr.idContrainte}>
                                                    <FontAwesomeIcon
                                                        icon={
                                                            ctr.contrainteRespectee == true
                                                                ? 'check'
                                                                : 'ban'
                                                        }
                                                        color={
                                                            ctr.contrainteRespectee == true
                                                                ? 'green'
                                                                : 'red'
                                                        }
                                                        className="me-2"
                                                    />
                                                    {ctr.libelleContrainte}
                                                    <br />
                                                </Fragment>
                                            );
                                        })}
                                </small>
                            </p>
                        </center>
                    </>
                ) : null}
            </div>
        </>
    );
};

export default OneCommandeStep7Stock;
