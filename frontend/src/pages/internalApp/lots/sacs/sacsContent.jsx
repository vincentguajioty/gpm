import { useEffect, useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { ButtonGroup, ToggleButton, Row, Col, Form, Button, Modal } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';
import Select from 'react-select';
import { emplacementsDelete } from 'helpers/deleteModalWarningContent';

import { Axios } from 'helpers/axios';
import HabilitationService from 'services/habilitationsService';

import MaterielsTable from '../materiels/materielsTable';

import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { emplacementsFormSchema } from 'helpers/yupValidationSchema';
import CodesBarreModal from 'components/widgets/CodeBarreModal';

/**
 * Emplacements d'un sac et leur matériel ({@link MaterielsTable}) : choix d'un emplacement, création, modification
 * (sac, libellé), suppression (`sac_ajout`, `sac_modification`), code barre de l'emplacement (`codeBarre_lecture`).
 *
 * @param {object} props
 * @param {number|string} props.idSac Sac.
 * @param {number|null} [props.lockIdSac=null] Sac imposé aux emplacements créés.
 * @param {boolean} [props.inventaireEnCours=false] Inventaire en cours : pas de modification.
 * @param {boolean} [props.fullDisplay=true] Affiche les intitulés des formulaires (`false` dans la fiche d'un lot).
 * @param {boolean} [props.displayActionsForMateriels=true] Actions sur le matériel des emplacements.
 */
const SacsContent = ({
    idSac,
    lockIdSac = null,
    inventaireEnCours = false,
    fullDisplay = true,
    displayActionsForMateriels = true,
}) => {
    const [idEmplacement, setIdEmplacement] = useState();
    const [emplacements, setEmplacements] = useState([]);
    const [sacs, setSacs] = useState([]);

    const [showEdit, setShowEdit] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        reset,
        control,
    } = useForm({
        resolver: yupResolver(emplacementsFormSchema),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeurs = useWatch({ control });

    const getEmplacements = useCallback(
        async (estActif = () => true) => {
            try {
                const getData = await Axios.post('/sacs/getEmplacementsOneSac', {
                    idSac: idSac,
                });
                if (!estActif()) {
                    return;
                }
                setEmplacements(getData.data);

                let getForForm = await Axios.get('/select/getSacsFull');
                if (!estActif()) {
                    return;
                }
                setSacs(getForForm.data);

                setIsLoading(false);
            } catch (error) {
                console.log(error);
            }
        },
        [idSac],
    );

    useChargement(getEmplacements);

    useEffect(() => {
        if (idEmplacement == 0 || idEmplacement == null) {
            reset();
            setValue('idSac', idSac);
        } else {
            let oneItemFromArray = emplacements.filter((emp) => emp.idEmplacement == idEmplacement);
            oneItemFromArray = oneItemFromArray[0];
            setValue('libelleEmplacement', oneItemFromArray.libelleEmplacement);
            setValue('idSac', oneItemFromArray.idSac);
        }

        if (lockIdSac > 0) {
            setValue('idSac', lockIdSac);
        }
    }, [idEmplacement, emplacements, idSac, lockIdSac, reset, setValue]);

    const ajouterModifierEntree = async (data) => {
        try {
            setIsLoading(true);

            if (idEmplacement > 0) {
                await Axios.post('/sacs/updateEmplacement', {
                    idEmplacement: idEmplacement,
                    libelleEmplacement: data.libelleEmplacement,
                    idSac: data.idSac,
                });
                await getEmplacements();
            } else {
                const response = await Axios.post('/sacs/addEmplacement', {
                    libelleEmplacement: data.libelleEmplacement,
                    idSac: idSac,
                });

                await getEmplacements();
                setIdEmplacement(response.data.idEmplacement);
            }

            setIsLoading(false);
            setShowEdit(false);
        } catch (error) {
            console.error(error);
        }
    };

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const handleCloseDeleteModal = () => {
        setShowDeleteModal(false);
        setIsLoading(false);
    };
    const handleShowDeleteModal = () => {
        setShowDeleteModal(true);
    };

    const supprimerEntree = async () => {
        try {
            setIsLoading(true);

            await Axios.post('/sacs/emplacementDelete', {
                idEmplacement: idEmplacement,
            });

            setShowEdit(false);
            setIdEmplacement();
            reset();
            getEmplacements();
            handleCloseDeleteModal();
            setIsLoading(false);
        } catch (e) {
            console.log(e);
        }
    };

    const toggleButtonGroup = (idEmplacementClicked) => {
        setShowEdit(false);
        if (idEmplacementClicked != idEmplacement) {
            setIdEmplacement(idEmplacementClicked);
        } else {
            setIdEmplacement();
        }
        if (idEmplacementClicked == 0) {
            setShowEdit(true);
        }
    };

    const toggleShowEdit = () => {
        setShowEdit(!showEdit);
    };

    return (
        <>
            <Modal
                show={showDeleteModal}
                onHide={handleCloseDeleteModal}
                backdrop="static"
                keyboard={false}
            >
                <Modal.Header closeButton>
                    <Modal.Title>Suppression</Modal.Title>
                </Modal.Header>
                <Modal.Body>{emplacementsDelete}</Modal.Body>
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

            <Row>
                <Col
                    md="12"
                    className="mb-2"
                >
                    {isLoading ? (
                        <LoaderInfiniteLoop />
                    ) : (
                        <>
                            {/* onClick et non onChange : sans type, l'input caché du ToggleButton est un champ texte qui ne
                                déclenche jamais onChange au clic ; et un radio déjà coché ne permettrait pas de désélectionner. */}
                            <ButtonGroup className="me-2">
                                {emplacements.map((empl, idx) => (
                                    <ToggleButton
                                        key={empl.idEmplacement}
                                        id={`radio-${idSac}-${idx + 1}`}
                                        variant={
                                            idEmplacement === empl.idEmplacement
                                                ? 'info'
                                                : 'outline-info'
                                        }
                                        name="radio"
                                        value={idEmplacement}
                                        checked={idEmplacement === empl.idEmplacement}
                                        onClick={() => {
                                            toggleButtonGroup(empl.idEmplacement);
                                        }}
                                        size="sm"
                                    >
                                        {empl.libelleEmplacement}
                                    </ToggleButton>
                                ))}
                            </ButtonGroup>
                            <ButtonGroup>
                                {idEmplacement != 0 ? (
                                    <ToggleButton
                                        key="add"
                                        id={`radio-${idSac}-a`}
                                        variant="outline-success"
                                        name="radio"
                                        value="0"
                                        checked={idEmplacement === 0}
                                        onClick={() => {
                                            toggleButtonGroup(0);
                                        }}
                                        size="sm"
                                        disabled={
                                            inventaireEnCours ||
                                            !HabilitationService.habilitations['sac_ajout']
                                        }
                                    >
                                        <FontAwesomeIcon icon="plus" />
                                    </ToggleButton>
                                ) : null}
                                {idEmplacement != null && idEmplacement != 0 ? (
                                    <ToggleButton
                                        key="edit"
                                        id={`radio-${idSac}-e`}
                                        variant={showEdit == true ? 'warning' : 'outline-warning'}
                                        name="radio"
                                        value="0"
                                        checked={showEdit == true}
                                        onClick={() => toggleShowEdit()}
                                        size="sm"
                                        disabled={
                                            inventaireEnCours ||
                                            !HabilitationService.habilitations['sac_modification']
                                        }
                                    >
                                        <FontAwesomeIcon icon="pen" />
                                    </ToggleButton>
                                ) : null}
                            </ButtonGroup>
                            {HabilitationService.habilitations['codeBarre_lecture'] &&
                            idEmplacement != null &&
                            idEmplacement != 0 ? (
                                <>
                                    <br />
                                    <CodesBarreModal
                                        valeurCodeBarre={'GPMEMP' + idEmplacement}
                                        title={"Voir le code barre de l'emplacement"}
                                    />
                                </>
                            ) : null}
                        </>
                    )}
                </Col>
                {idEmplacement != null &&
                showEdit == true &&
                HabilitationService.habilitations['sac_modification'] &&
                !inventaireEnCours ? (
                    <Col
                        md="12"
                        className="mb-2"
                    >
                        {idEmplacement > 0 && fullDisplay ? (
                            <h5>Propriétés de l'emplacement:</h5>
                        ) : null}
                        {idEmplacement == 0 && fullDisplay ? <h5>Créer un emplacement:</h5> : null}

                        <Form onSubmit={handleSubmit(ajouterModifierEntree)}>
                            <Row className="align-items-center g-3">
                                <Col xs="auto">
                                    <Form.Control
                                        size="sm"
                                        type="text"
                                        name="libelleEmplacement"
                                        id="libelleEmplacement"
                                        {...register('libelleEmplacement')}
                                        placeholder="Libellé de l'emplacement"
                                    />
                                    <small className="text-danger">
                                        {errors.libelleEmplacement?.message}
                                    </small>
                                </Col>
                                <Col xs="auto">
                                    <Select
                                        id="idSac"
                                        name="idSac"
                                        size="sm"
                                        classNamePrefix="react-select"
                                        closeMenuOnSelect={true}
                                        isClearable={true}
                                        isSearchable={true}
                                        isDisabled={isLoading || lockIdSac > 0}
                                        placeholder="Aucun sac selectionné"
                                        options={sacs}
                                        isOptionDisabled={(option) => option.inventaireEnCours}
                                        value={sacs.find((c) => c.value === valeurs.idSac)}
                                        onChange={(val) =>
                                            val != null
                                                ? setValue('idSac', val.value)
                                                : setValue('idSac', null)
                                        }
                                    />
                                    <small className="text-danger">{errors.idSac?.message}</small>
                                </Col>

                                <Col xs="auto">
                                    <Button
                                        type="submit"
                                        className="mb-2 me-1"
                                        variant="outline-primary"
                                        size="sm"
                                    >
                                        {idEmplacement > 0 ? 'Modifier' : 'Créer'}
                                    </Button>
                                    {emplacements.length > 1 && idEmplacement > 0 ? (
                                        <Button
                                            className="mb-2 me-1"
                                            variant="outline-danger"
                                            size="sm"
                                            onClick={handleShowDeleteModal}
                                        >
                                            Supprimer
                                        </Button>
                                    ) : null}
                                </Col>
                            </Row>
                        </Form>
                    </Col>
                ) : null}
                <Col
                    md={12}
                    className="mb-2"
                >
                    {idEmplacement && idEmplacement != null && idEmplacement > 0 ? (
                        <>
                            {fullDisplay ? <h5>Matériels de l'emplacement:</h5> : null}
                            <MaterielsTable
                                filterIdEmplacement={idEmplacement}
                                displayLibelleLot={false}
                                displayLibelleSac={false}
                                displayLibelleEmplacement={false}
                                displayNotif={false}
                                displayActions={displayActionsForMateriels}
                                hideAddButton={inventaireEnCours || !displayActionsForMateriels}
                            />
                        </>
                    ) : null}
                </Col>
            </Row>
        </>
    );
};

export default SacsContent;
