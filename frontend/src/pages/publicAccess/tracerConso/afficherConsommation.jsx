import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { Form, Button, Modal, Alert } from 'react-bootstrap';
import FalconCloseButton from 'components/common/FalconCloseButton';
import FalconComponentCard from 'components/common/FalconComponentCard';
import Select from 'react-select';
import GPMtable from 'components/gpmTable/gpmTable';
import IconButton from 'components/common/IconButton';
import { lotsConsommationsDelete } from 'helpers/deleteModalWarningContent';

import { Axios } from 'helpers/axios';

import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { consommationPubliqueModificationMateriel } from 'helpers/yupValidationSchema';

/**
 * Carte « Ce qui a été utilisé » : matériel saisi dans le rapport, modifiable et supprimable
 * (`consommation_updateElement`, `consommation_deleteElement`), puis « Valider la saisie » avec un commentaire
 * (`consommation_terminerSaisie`), après quoi la saisie n'est plus modifiable.
 *
 * @param {object} props
 * @param {import('socket.io-client').Socket} props.socket Connexion temps réel au salon de la consommation : les
 *        modifications des autres participants arrivent sans recharger.
 * @param {number|string} props.idConsommation Rapport de consommation.
 * @param {object} props.consommation Rapport (`consommation`, `elements`…).
 */
const AfficherConsommable = ({ socket, idConsommation, consommation }) => {
    const colonnes = [
        {
            accessorKey: 'libelleLot',
            header: 'Lot',
        },
        {
            accessorKey: 'libelleMateriel',
            header: 'Matériel',
        },
        {
            accessorKey: 'quantiteConsommation',
            header: 'Quantité',
        },
        {
            accessorKey: 'actions',
            header: 'Actions',
            cell: ({ row }) => {
                return (
                    <>
                        <IconButton
                            icon="pen"
                            size="sm"
                            variant="outline-warning"
                            className="me-1"
                            onClick={() => {
                                handleShowUpdateModal(row.original.idConsommationMateriel);
                            }}
                        />
                        <IconButton
                            icon="trash"
                            size="sm"
                            variant="outline-danger"
                            className="me-1"
                            onClick={() => {
                                handleShowDeleteModal(row.original.idConsommationMateriel);
                            }}
                        />
                    </>
                );
            },
        },
    ];

    const [isLoading, setIsLoading] = useState(false);
    const [catalogue, setCatalogue] = useState([]);
    const [lots, setLots] = useState([]);

    const initPage = useCallback(async (estActif = () => true) => {
        try {
            let getForSelect = await Axios.get('/select/getPublicCatalogueMateriel');
            if (!estActif()) {
                return;
            }
            setCatalogue(getForSelect.data);

            getForSelect = await Axios.get('/select/getLotsPublics');
            if (!estActif()) {
                return;
            }
            setLots(getForSelect.data);
        } catch (error) {
            console.log(error);
        }
    }, []);

    const { chargementInitial } = useChargement(initPage);
    // Boutons bloqués pendant le premier chargement et pendant un enregistrement
    const enAttente = isLoading || chargementInitial;

    /* UPDATE */
    const [showUpdateModal, setShowUpdateModal] = useState(false);
    const [updateModalIdConsommationMateriel, setUpdateModalIdConsommationMateriel] = useState();

    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        reset,
        control,
    } = useForm({
        resolver: yupResolver(consommationPubliqueModificationMateriel),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeurs = useWatch({ control });

    const handleCloseUpdateModal = () => {
        setUpdateModalIdConsommationMateriel();
        setShowUpdateModal(false);
        setIsLoading(false);
    };
    const handleShowUpdateModal = (id) => {
        setUpdateModalIdConsommationMateriel(id);
        setShowUpdateModal(true);

        let oneItem = consommation.elements.filter((elem) => elem.idConsommationMateriel == id)[0];
        setValue('idMaterielCatalogue', oneItem.idMaterielCatalogue);
        setValue('idLot', oneItem.idLot);
        setValue('quantiteConsommation', oneItem.quantiteConsommation);
    };

    const updateConso = async (data) => {
        try {
            setIsLoading(true);

            await socket.emit('consommation_updateElement', {
                idConsommation: idConsommation,
                idConsommationMateriel: updateModalIdConsommationMateriel,
                idMaterielCatalogue: data.idMaterielCatalogue,
                idLot: data.idLot,
                quantiteConsommation: data.quantiteConsommation,
            });

            handleCloseUpdateModal();
            reset();
            setIsLoading(false);
        } catch (error) {
            console.log(error);
        }
    };

    /* DELETE */
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteModalIdConsommationMateriel, setDeleteModalIdConsommationMateriel] = useState();

    const handleCloseDeleteModal = () => {
        setDeleteModalIdConsommationMateriel();
        setShowDeleteModal(false);
        setIsLoading(false);
    };
    const handleShowDeleteModal = (id) => {
        setDeleteModalIdConsommationMateriel(id);
        setShowDeleteModal(true);
    };

    const supprimerEntree = async () => {
        try {
            setIsLoading(true);

            await socket.emit('consommation_deleteElement', {
                idConsommationMateriel: deleteModalIdConsommationMateriel,
                idConsommation: idConsommation,
            });

            handleCloseDeleteModal();
            setIsLoading(false);
        } catch (e) {
            console.log(e);
        }
    };

    /* FIN CONSOMMATION */
    const [showFinishModal, setShowFinishModal] = useState(false);
    const [commentaire, setCommentaire] = useState();
    const handleCloseFinishModal = () => {
        setShowFinishModal(false);
        setIsLoading(false);
    };
    const handleShowFinishModal = () => {
        setShowFinishModal(true);
    };

    const finirLaConso = async () => {
        try {
            setIsLoading(true);

            await socket.emit('consommation_terminerSaisie', {
                idConsommation: idConsommation,
                commentairesConsommation: commentaire,
            });
        } catch (e) {
            console.log(e);
        }
    };

    return (
        <>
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
                <Modal.Body>{lotsConsommationsDelete}</Modal.Body>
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
                        disabled={enAttente}
                    >
                        {enAttente ? 'Patientez...' : 'Supprimer'}
                    </Button>
                </Modal.Footer>
            </Modal>

            <Modal
                show={showFinishModal}
                onHide={handleCloseFinishModal}
                backdrop="static"
                size="lg"
                keyboard={false}
            >
                <Modal.Header>
                    <Modal.Title>Valider la saisie</Modal.Title>
                    <FalconCloseButton onClick={handleCloseFinishModal} />
                </Modal.Header>
                <Modal.Body>
                    <Alert>
                        Vous êtes sur le point de valider la saisie qui ne pourra plus être modifiée
                        par la suite. Le prochain écran vous permettera de gérer le
                        reconditionnement avec des réserves.
                    </Alert>
                    <Form.Control
                        size="sm"
                        as="textarea"
                        placeholder="Zone de commentaires"
                        rows={5}
                        name={'commentaire'}
                        id={'commentaire'}
                        onChange={(e) => {
                            setCommentaire(e.target.value);
                        }}
                    />
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        variant="secondary"
                        onClick={handleCloseFinishModal}
                    >
                        Annuler
                    </Button>
                    <Button
                        variant="success"
                        onClick={finirLaConso}
                        disabled={enAttente}
                    >
                        {enAttente ? 'Patientez...' : 'Valider'}
                    </Button>
                </Modal.Footer>
            </Modal>

            <Modal
                show={showUpdateModal}
                onHide={handleCloseUpdateModal}
                backdrop="static"
                keyboard={false}
            >
                <Modal.Header>
                    <Modal.Title>Mise à jour</Modal.Title>
                    <FalconCloseButton onClick={handleCloseUpdateModal} />
                </Modal.Header>
                <Modal.Body>
                    <Form onSubmit={handleSubmit(updateConso)}>
                        <Form.Group className="mb-3">
                            <Form.Label>Matériel utilisé:</Form.Label>
                            <Select
                                id="idMaterielCatalogue"
                                name="idMaterielCatalogue"
                                size="sm"
                                classNamePrefix="react-select"
                                closeMenuOnSelect={true}
                                isClearable={true}
                                isSearchable={true}
                                isDisabled={true}
                                placeholder="Aucun élément selectionné"
                                options={catalogue}
                                value={catalogue.find(
                                    (c) => c.value === valeurs.idMaterielCatalogue,
                                )}
                                onChange={(val) =>
                                    val != null
                                        ? setValue('idMaterielCatalogue', val.value)
                                        : setValue('idMaterielCatalogue', null)
                                }
                            />
                            <small className="text-danger">
                                {errors.idMaterielCatalogue?.message}
                            </small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Où l'avez vous pris ?</Form.Label>
                            <Select
                                id="idLot"
                                name="idLot"
                                size="sm"
                                classNamePrefix="react-select"
                                closeMenuOnSelect={true}
                                isClearable={true}
                                isSearchable={true}
                                isDisabled={enAttente}
                                placeholder="Aucun emplacement selectionné"
                                options={lots}
                                value={lots.find((c) => c.value === valeurs.idLot)}
                                onChange={(val) =>
                                    val != null
                                        ? setValue('idLot', val.value)
                                        : setValue('idLot', null)
                                }
                            />
                            <small className="text-danger">{errors.idLot?.message}</small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Quelle quantité ?</Form.Label>
                            <Form.Control
                                size="sm"
                                type="number"
                                min="1"
                                name="quantiteConsommation"
                                id="quantiteConsommation"
                                {...register('quantiteConsommation')}
                            />
                            <small className="text-danger">
                                {errors.quantiteConsommation?.message}
                            </small>
                        </Form.Group>

                        <div className="d-grid gap-2 mt-3">
                            <Button
                                variant="primary"
                                className="me-2 mb-1"
                                type="submit"
                                disabled={enAttente}
                            >
                                {enAttente ? 'Patientez...' : 'Modifier'}
                            </Button>
                        </div>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        variant="secondary"
                        onClick={handleCloseUpdateModal}
                    >
                        Annuler
                    </Button>
                </Modal.Footer>
            </Modal>

            <FalconComponentCard>
                <FalconComponentCard.Header title="Ce qui a été utilisé" />
                <FalconComponentCard.Body>
                    <GPMtable
                        columns={colonnes}
                        data={consommation.elements}
                        topButtonShow={false}
                    />
                    <div className="d-grid gap-2 mt-3">
                        <Button
                            variant="primary"
                            className="me-2 mb-1"
                            onClick={handleShowFinishModal}
                            disabled={enAttente}
                        >
                            {enAttente
                                ? 'Patientez...'
                                : 'Evènement terminé, passer au reconditionnement'}
                        </Button>
                    </div>
                </FalconComponentCard.Body>
            </FalconComponentCard>
        </>
    );
};

export default AfficherConsommable;
