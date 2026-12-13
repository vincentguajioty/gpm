import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { Link, useNavigate } from 'react-router';
import { Offcanvas, Button, Form, Modal, ButtonGroup, ToggleButton } from 'react-bootstrap';
import FalconCloseButton from 'components/common/FalconCloseButton';
import FalconComponentCard from 'components/common/FalconComponentCard';
import ActionButton from 'components/common/ActionButton';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';
import IconButton from 'components/common/IconButton';
import GPMtable from 'components/gpmTable/gpmTable';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import SoftBadge from 'components/common/SoftBadge';
import Select from 'react-select';
import dayjs from 'helpers/dates';
import { lotsDelete } from 'helpers/deleteModalWarningContent';

import HabilitationService from 'services/habilitationsService';

import { Axios } from 'helpers/axios';

import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { lotsAddForm, lotsDuplicateForm } from 'helpers/yupValidationSchema';

import DatePicker from 'react-datepicker';
import { registerLocale, setDefaultLocale } from 'react-datepicker';
import fr from 'date-fns/locale/fr';
registerLocale('fr', fr);
setDefaultLocale('fr');

/**
 * Tableau des lots (`lots/getLots`) : état, type, identifiant, matériels, prochain inventaire, alertes en cours,
 * notifications. Avec `lots_ajout` : nouveau lot, à partir de zéro (`lots/addLot`) ou en dupliquant un lot
 * (`lots/duplicateLot`) ; avec `lots_suppression` : suppression ; export étendu des lots (`lots/exporterLotsEtendus`).
 *
 * @param {object} props
 * @param {boolean} [props.display…=true] Affichage de chaque colonne : libellé, état, type, identifiant, matériels,
 *        prochain inventaire, alertes en cours, notifications, actions.
 * @param {boolean} [props.filterUserAffected=false] Seulement les lots dont l'utilisateur est responsable (accueil).
 * @param {string|null} [props.alternativeTitle=null] Titre de la carte à la place de « Lots ».
 */
const LotsTable = ({
    displayLibelleLot = true,
    displayLibelleLotsEtat = true,
    displayLibelleTypeLot = true,
    displayIdentifiant = true,
    displayMateriels = true,
    displayProchainInventaire = true,
    displayNbAlertesEnCours = true,
    displayNotifiationEnabled = true,
    displayActions = true,
    filterUserAffected = false,
    alternativeTitle = null,
}) => {
    const [readyToDisplay, setReadyToDisplay] = useState(false);
    const [lotsArray, setLotsArray] = useState([]);

    const initPage = useCallback(
        async (estActif = () => true) => {
            try {
                const getConfig = await Axios.get('/lots/getLots');
                if (!estActif()) {
                    return;
                }

                if (filterUserAffected == true) {
                    setLotsArray(
                        getConfig.data.filter(
                            (lot) => lot.idPersonne == HabilitationService.habilitations.idPersonne,
                        ),
                    );
                } else {
                    setLotsArray(getConfig.data);
                }

                setReadyToDisplay(true);
            } catch (error) {
                console.log(error);
            }
        },
        [filterUserAffected],
    );

    const colonnes = [
        {
            accessorKey: 'libelleLot',
            isHidden: !displayLibelleLot,
            header: 'Libellé',
            cell: ({ row }) => {
                return <Link to={'/lots/' + row.original.idLot}>{row.original.libelleLot}</Link>;
            },
        },
        {
            accessorKey: 'libelleLotsEtat',
            isHidden: !displayLibelleLotsEtat,
            header: 'Etat',
        },
        {
            accessorKey: 'libelleTypeLot',
            isHidden: !displayLibelleTypeLot,
            header: 'Référentiel',
            cell: ({ row }) => {
                return (
                    <SoftBadge
                        bg={
                            row.original.alerteConfRef == 1
                                ? 'danger'
                                : row.original.alerteConfRef == 0
                                  ? 'success'
                                  : 'secondary'
                        }
                    >
                        {row.original.libelleTypeLot != null ? row.original.libelleTypeLot : 'N/A'}
                    </SoftBadge>
                );
            },
        },
        {
            accessorKey: 'identifiant',
            isHidden: !displayIdentifiant,
            header: 'Référent',
        },
        {
            accessorKey: 'materiels',
            isHidden: !displayMateriels,
            header: 'Quantité de matériel',
            cell: ({ row }) => {
                return (
                    <>
                        {row.original.materielsOK > 0 ? (
                            <SoftBadge
                                className="me-1"
                                bg="success"
                            >
                                {row.original.materielsOK}
                            </SoftBadge>
                        ) : null}
                        {row.original.materielsLimites > 0 ? (
                            <SoftBadge
                                className="me-1"
                                bg="warning"
                            >
                                {row.original.materielsLimites}
                            </SoftBadge>
                        ) : null}
                        {row.original.materielsAlerte > 0 ? (
                            <SoftBadge
                                className="me-1"
                                bg="danger"
                            >
                                {row.original.materielsAlerte}
                            </SoftBadge>
                        ) : null}
                    </>
                );
            },
        },
        {
            accessorKey: 'prochainInventaire',
            isHidden: !displayProchainInventaire,
            header: 'Prochain Inventaire',
            cell: ({ row }) => {
                return row.original.inventaireEnCours == true ? (
                    <SoftBadge bg="primary">Inventaire en cours</SoftBadge>
                ) : (
                    <SoftBadge
                        bg={
                            row.original.prochainInventaire != null
                                ? new Date(row.original.prochainInventaire) < new Date()
                                    ? 'danger'
                                    : 'success'
                                : 'secondary'
                        }
                    >
                        {row.original.prochainInventaire != null
                            ? dayjs(row.original.prochainInventaire).format('DD/MM/YYYY')
                            : 'N/A'}
                    </SoftBadge>
                );
            },
        },
        {
            accessorKey: 'nbAlertesEnCours',
            isHidden: !displayNbAlertesEnCours,
            header: 'Alertes Bénévoles',
            cell: ({ getValue }) => {
                const value = getValue();
                return value > 0 ? <SoftBadge>{value}</SoftBadge> : null;
            },
        },
        {
            accessorKey: 'notifiationEnabled',
            isHidden: !displayNotifiationEnabled,
            header: 'Notifications',
            cell: ({ getValue }) => {
                const value = getValue();
                return value == true ? (
                    <FontAwesomeIcon icon="bell" />
                ) : (
                    <FontAwesomeIcon icon="bell-slash" />
                );
            },
        },
        {
            accessorKey: 'actions',
            isHidden: !displayActions,
            header: 'Actions',
            cell: ({ row }) => {
                return (
                    <>
                        <IconButton
                            icon="eye"
                            size="sm"
                            variant="outline-primary"
                            className="me-1"
                            onClick={() => {
                                navigate('/lots/' + row.original.idLot);
                            }}
                        />
                        {HabilitationService.habilitations['lots_suppression'] &&
                        row.original.inventaireEnCours != true ? (
                            <IconButton
                                icon="trash"
                                size="sm"
                                variant="outline-danger"
                                className="me-1"
                                onClick={() => {
                                    handleShowDeleteModal(row.original.idLot);
                                }}
                            />
                        ) : null}
                    </>
                );
            },
        },
    ];

    useChargement(initPage);

    const navigate = useNavigate();
    //formulaire d'ajout
    const [showOffCanevas, setShowOffCanevas] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [formMode, setFormMode] = useState('new');
    const [etats, setEtats] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [lotsExistants, setLotsExistants] = useState([]);
    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        reset,
        control,
    } = useForm({
        resolver: yupResolver(lotsAddForm),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeurs = useWatch({ control: control });
    const {
        register: registerDupl,
        handleSubmit: handleSubmitDupl,
        formState: { errors: errorsDupl },
        setValue: setValueDupl,
        reset: resetDupl,
        control: controlDupl,
    } = useForm({
        resolver: yupResolver(lotsDuplicateForm),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeursDupl = useWatch({ control: controlDupl });
    const handleCloseOffCanevas = () => {
        setShowOffCanevas(false);
        reset();
        resetDupl();
        setIsLoading(false);
    };
    const handleShowOffCanevas = async () => {
        try {
            setShowOffCanevas(true);
            setIsLoading(true);
            setValue('dateDernierInventaire', new Date());

            let getDataForSelect = await Axios.get('/select/getNotificationsEnabled');
            setNotifications(getDataForSelect.data);
            getDataForSelect = await Axios.get('/select/getEtatsLots');
            setEtats(getDataForSelect.data);
            getDataForSelect = await Axios.get('/select/getLots');
            setLotsExistants(getDataForSelect.data);

            setIsLoading(false);
        } catch (error) {
            console.log(error);
        }
    };
    const ajouterEntree = async (data) => {
        try {
            setIsLoading(true);

            const response = await Axios.post('/lots/addLot', {
                libelleLot: data.libelleLot,
                idNotificationEnabled: data.idNotificationEnabled,
                idLotsEtat: data.idLotsEtat,
                dateDernierInventaire: data.dateDernierInventaire,
                frequenceInventaire: data.frequenceInventaire,
            });

            let idTarget = response.data.idLot;
            navigate('/lots/' + idTarget);

            handleCloseOffCanevas();
            setIsLoading(false);
        } catch (error) {
            console.log(error);
        }
    };
    const dupliquerEntree = async (data) => {
        try {
            setIsLoading(true);

            const response = await Axios.post('/lots/duplicateLot', {
                libelleLot: data.libelleLot,
                idLot: data.idLot,
            });

            let idTarget = response.data.idLot;
            navigate('/lots/' + idTarget);

            handleCloseOffCanevas();
            setIsLoading(false);
        } catch (error) {
            console.log(error);
        }
    };

    /* DELETE */
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteModalIdLot, setDeleteModalIdLot] = useState();

    const handleCloseDeleteModal = () => {
        setDeleteModalIdLot();
        setShowDeleteModal(false);
        setIsLoading(false);
    };
    const handleShowDeleteModal = (id) => {
        setDeleteModalIdLot(id);
        setShowDeleteModal(true);
    };

    const supprimerEntree = async () => {
        try {
            setIsLoading(true);

            await Axios.post('/lots/lotsDelete', {
                idLot: deleteModalIdLot,
            });

            initPage();
            handleCloseDeleteModal();
            setIsLoading(false);
        } catch (e) {
            console.log(e);
        }
    };

    //Export
    const requestExport = async () => {
        try {
            setIsLoading(true);

            let fileRequest = await Axios.get('/lots/exporterLotsEtendus');

            let documentData = await Axios.post(
                'getSecureFile/temp',
                {
                    fileName: fileRequest.data.fileName,
                },
                {
                    responseType: 'blob',
                },
            );

            // create file link in browser's memory
            const href = URL.createObjectURL(documentData.data);

            // create "a" HTML element with href to file & click
            const link = document.createElement('a');
            link.href = href;
            link.setAttribute('download', fileRequest.data.fileName); //or any other extension
            document.body.appendChild(link);
            link.click();

            // clean up "a" element & remove ObjectURL
            document.body.removeChild(link);
            URL.revokeObjectURL(href);

            setIsLoading(false);
        } catch (error) {
            console.log(error);
        }
    };

    return (
        <>
            <Offcanvas
                show={showOffCanevas}
                onHide={handleCloseOffCanevas}
                placement="end"
            >
                <Offcanvas.Header closeButton>
                    <Offcanvas.Title>Nouveau Lot</Offcanvas.Title>
                </Offcanvas.Header>
                <Offcanvas.Body>
                    <ButtonGroup>
                        <ToggleButton
                            key="new"
                            id="radio-new"
                            variant={formMode == 'new' ? 'info' : 'outline-info'}
                            name="formMode"
                            type="radio"
                            value="0"
                            checked={formMode == 'new'}
                            onChange={() => setFormMode('new')}
                            size="sm"
                        >
                            A partir de zéro
                        </ToggleButton>
                        <ToggleButton
                            key="duplicate"
                            id="radio-duplicate"
                            variant={formMode == 'duplicate' ? 'info' : 'outline-info'}
                            name="formMode"
                            type="radio"
                            value="0"
                            checked={formMode == 'duplicate'}
                            onChange={() => setFormMode('duplicate')}
                            size="sm"
                        >
                            Dupliquer un lot
                        </ToggleButton>
                    </ButtonGroup>

                    {formMode == 'new' ? (
                        <Form onSubmit={handleSubmit(ajouterEntree)}>
                            <Form.Group className="mb-3">
                                <Form.Label>Libellé</Form.Label>
                                <Form.Control
                                    size="sm"
                                    type="text"
                                    name="libelleLot"
                                    id="libelleLot"
                                    {...register('libelleLot')}
                                />
                                <small className="text-danger">{errors.libelleLot?.message}</small>
                            </Form.Group>
                            <Form.Group className="mb-3">
                                <Form.Label>Etat</Form.Label>
                                <Select
                                    id="idLotsEtat"
                                    name="idLotsEtat"
                                    size="sm"
                                    classNamePrefix="react-select"
                                    closeMenuOnSelect={true}
                                    isClearable={true}
                                    isSearchable={true}
                                    isDisabled={isLoading}
                                    placeholder="Aucun état"
                                    options={etats}
                                    value={etats.find((c) => c.value === valeurs.idLotsEtat)}
                                    onChange={(val) =>
                                        val != null
                                            ? setValue('idLotsEtat', val.value)
                                            : setValue('idLotsEtat', null)
                                    }
                                />
                                <small className="text-danger">{errors.idLotsEtat?.message}</small>
                            </Form.Group>
                            <Form.Group className="mb-3">
                                <Form.Label>Notifications</Form.Label>
                                <Select
                                    id="idNotificationEnabled"
                                    name="idNotificationEnabled"
                                    size="sm"
                                    classNamePrefix="react-select"
                                    closeMenuOnSelect={true}
                                    isClearable={true}
                                    isSearchable={true}
                                    isDisabled={isLoading}
                                    placeholder="Aucun élément selectionné"
                                    options={notifications}
                                    value={notifications.find(
                                        (c) => c.value === valeurs.idNotificationEnabled,
                                    )}
                                    onChange={(val) =>
                                        val != null
                                            ? setValue('idNotificationEnabled', val.value)
                                            : setValue('idNotificationEnabled', null)
                                    }
                                />
                                <small className="text-danger">
                                    {errors.idNotificationEnabled?.message}
                                </small>
                            </Form.Group>
                            <Form.Group className="mb-3">
                                <Form.Label>Date du dernier inventaire</Form.Label>
                                <DatePicker
                                    selected={valeurs.dateDernierInventaire}
                                    onChange={(date) => setValue('dateDernierInventaire', date)}
                                    formatWeekDay={(day) => day.slice(0, 3)}
                                    className="form-control"
                                    placeholderText="Choisir une date"
                                    dateFormat="dd/MM/yyyy"
                                    fixedHeight
                                    locale="fr"
                                />
                                <small className="text-danger">
                                    {errors.dateDernierInventaire?.message}
                                </small>
                            </Form.Group>
                            <Form.Group className="mb-3">
                                <Form.Label>Fréquence d'inventaire (jours)</Form.Label>
                                <Form.Control
                                    size="sm"
                                    type="number"
                                    min="0"
                                    step="1"
                                    name="frequenceInventaire"
                                    id="frequenceInventaire"
                                    {...register('frequenceInventaire')}
                                />
                                <small className="text-danger">
                                    {errors.frequenceInventaire?.message}
                                </small>
                            </Form.Group>
                            <Button
                                variant="primary"
                                className="me-2 mb-1"
                                type="submit"
                                disabled={isLoading}
                            >
                                {isLoading ? 'Patientez...' : 'Ajouter'}
                            </Button>
                        </Form>
                    ) : null}

                    {formMode == 'duplicate' ? (
                        <Form onSubmit={handleSubmitDupl(dupliquerEntree)}>
                            <Form.Group className="mb-3">
                                <Form.Label>Lot à dupliquer</Form.Label>
                                <Select
                                    id="idLot"
                                    name="idLot"
                                    size="sm"
                                    classNamePrefix="react-select"
                                    closeMenuOnSelect={true}
                                    isClearable={true}
                                    isSearchable={true}
                                    isDisabled={isLoading}
                                    placeholder="Aucun lot selectionné"
                                    options={lotsExistants}
                                    value={lotsExistants.find((c) => c.value === valeursDupl.idLot)}
                                    onChange={(val) =>
                                        val != null
                                            ? setValueDupl('idLot', val.value)
                                            : setValueDupl('idLot', null)
                                    }
                                />
                                <small className="text-danger">{errorsDupl.idLot?.message}</small>
                            </Form.Group>
                            <Form.Group className="mb-3">
                                <Form.Label>Libellé du nouveau lot</Form.Label>
                                <Form.Control
                                    size="sm"
                                    type="text"
                                    name="libelleLot"
                                    id="libelleLot"
                                    {...registerDupl('libelleLot')}
                                />
                                <small className="text-danger">
                                    {errorsDupl.libelleLot?.message}
                                </small>
                            </Form.Group>
                            <Button
                                variant="primary"
                                className="me-2 mb-1"
                                type="submit"
                                disabled={isLoading}
                            >
                                {isLoading ? 'Patientez...' : 'Dupliquer'}
                            </Button>
                        </Form>
                    ) : null}
                </Offcanvas.Body>
            </Offcanvas>

            <Modal
                show={showDeleteModal}
                onHide={handleCloseDeleteModal}
                backdrop="static"
                keyboard={false}
            >
                <Modal.Header>
                    <Modal.Title>Suppression</Modal.Title>
                    <FalconCloseButton onClick={handleCloseDeleteModal} />
                </Modal.Header>
                <Modal.Body>{lotsDelete}</Modal.Body>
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

            <FalconComponentCard
                noGuttersBottom
                className="mb-3"
            >
                <FalconComponentCard.Body
                    scope={{ ActionButton }}
                    noLight
                >
                    {readyToDisplay ? (
                        <GPMtable
                            columns={colonnes}
                            data={lotsArray}
                            topButtonShow={true}
                            topButton={
                                alternativeTitle != null ? (
                                    <h5>{alternativeTitle}</h5>
                                ) : (
                                    <>
                                        {HabilitationService.habilitations['lots_ajout'] ? (
                                            <IconButton
                                                icon="plus"
                                                size="sm"
                                                variant="outline-success"
                                                onClick={handleShowOffCanevas}
                                            >
                                                Nouveau lot
                                            </IconButton>
                                        ) : (
                                            ''
                                        )}

                                        {HabilitationService.habilitations['lots_lecture'] &&
                                        HabilitationService.habilitations['sac_lecture'] &&
                                        HabilitationService.habilitations['materiel_lecture'] ? (
                                            <IconButton
                                                icon="download"
                                                size="sm"
                                                variant="outline-info"
                                                onClick={requestExport}
                                                className="ms-1"
                                                disabled={isLoading}
                                            >
                                                {isLoading
                                                    ? 'Génération en cours'
                                                    : 'Télécharger un état des lieux complet'}
                                            </IconButton>
                                        ) : (
                                            ''
                                        )}
                                    </>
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

export default LotsTable;
