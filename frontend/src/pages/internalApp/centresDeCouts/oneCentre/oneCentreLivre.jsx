import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Modal, Button, Offcanvas, Form, FloatingLabel } from 'react-bootstrap';
import FalconCloseButton from 'components/common/FalconCloseButton';

import GPMtable from 'components/gpmTable/gpmTable';
import dayjs from 'helpers/dates';
import IconButton from 'components/common/IconButton';
import Select from 'react-select';
import { operationCentreCoutsDelete } from 'helpers/deleteModalWarningContent';

import HabilitationService from 'services/habilitationsService';
import { Axios } from 'helpers/axios';

import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { operationLivreDeCompte } from 'helpers/yupValidationSchema';

import DatePicker from 'react-datepicker';
import { registerLocale, setDefaultLocale } from 'react-datepicker';
import fr from 'date-fns/locale/fr';
import SoftBadge from 'components/common/SoftBadge';
import { nl2br } from 'helpers/nl2br';
registerLocale('fr', fr);
setDefaultLocale('fr');

/**
 * Onglet « Livre de comptes » : opérations du centre (date, libellé, montants entrant et sortant, responsable,
 * détails, commande liée), ajout et modification dans un panneau latéral (`centresCouts/addOperation`,
 * `centresCouts/updateOperation`), suppression après confirmation (`centresCouts/centreCoutsOperationsDelete`).
 *
 * @param {object} props
 * @param {number|string} props.idCentreDeCout Centre de coûts.
 * @param {object} props.centre Centre chargé.
 * @param {Function} props.recharger Recharge la page après un enregistrement.
 * @param {boolean} props.tabInReadOnly Lecture seule : l'utilisateur n'est pas gérant actif du centre.
 * @param {object|false} props.mesDroits Droits de l'utilisateur comme gérant du centre (montant maximal, dépassement
 *        de budget, opérations sur centre clos), ou `false`.
 */
const OneCentreLivre = ({ idCentreDeCout, centre, recharger, tabInReadOnly, mesDroits }) => {
    const navigate = useNavigate();
    const colonnes = [
        {
            accessorKey: 'dateOperation',
            header: 'Date',
            cell: ({ getValue }) => {
                const value = getValue();
                return value && value != null ? dayjs(value).format('DD/MM/YYYY HH:mm') : null;
            },
        },
        {
            accessorKey: 'libelleOperation',
            header: 'Titre',
        },
        {
            accessorKey: 'montantSortant',
            header: 'Transaction',
            cell: ({ row }) => {
                return (
                    <>
                        {row.original.montantSortant ? (
                            <SoftBadge
                                className="me-1 mb-1"
                                bg="warning"
                            >
                                - {row.original.montantSortant} €
                            </SoftBadge>
                        ) : null}
                        {row.original.montantEntrant ? (
                            <SoftBadge
                                className="me-1 mb-1"
                                bg="info"
                            >
                                + {row.original.montantEntrant} €
                            </SoftBadge>
                        ) : null}
                    </>
                );
            },
        },
        {
            accessorKey: 'detailsMoyenTransaction',
            header: 'Détails',
            cell: ({ getValue }) => {
                const value = getValue();
                return nl2br(value);
            },
        },
        {
            accessorKey: 'identifiant',
            header: 'Responsable',
        },
        {
            accessorKey: 'idCommande',
            header: 'Commande',
            cell: ({ getValue }) => {
                const value = getValue();
                if (value && value != null) {
                    if (HabilitationService.habilitations.commande_lecture) {
                        return (
                            <IconButton
                                icon="eye"
                                size="sm"
                                variant="outline-primary"
                                className="me-1"
                                onClick={() => {
                                    navigate('/commandes/' + value);
                                }}
                            />
                        );
                    } else {
                        return 'Commande ' + value;
                    }
                } else {
                    return null;
                }
            },
        },
        {
            accessorKey: 'actions',
            header: 'Actions',
            cell: ({ row }) => {
                return (
                    <>
                        {HabilitationService.habilitations['cout_etreEnCharge'] &&
                        !tabInReadOnly ? (
                            <IconButton
                                icon="pen"
                                size="sm"
                                variant="outline-warning"
                                className="me-1"
                                onClick={() => {
                                    handleShowOffCanevas(row.original.idOperations);
                                }}
                            />
                        ) : null}
                        {HabilitationService.habilitations['cout_supprimer'] && !tabInReadOnly ? (
                            <IconButton
                                icon="trash"
                                size="sm"
                                variant="outline-danger"
                                className="me-1"
                                onClick={() => {
                                    handleShowDeleteModal(row.original.idOperations);
                                }}
                            />
                        ) : null}
                    </>
                );
            },
        },
    ];

    /*FORM*/
    const [showOffCanevas, setShowOffCanevas] = useState(false);
    const [offCanevasIdOperations, setOffCanevasIdOperations] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        reset,
        control,
    } = useForm({
        resolver: yupResolver(operationLivreDeCompte),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeurs = useWatch({ control });
    const handleCloseOffCanevas = () => {
        setOffCanevasIdOperations();
        setShowOffCanevas(false);
        reset();
        setIsLoading(false);
    };
    const [personnes, setPersonnes] = useState([]);
    const handleShowOffCanevas = async (id) => {
        try {
            if (mesDroits == false) {
                return;
            }

            setOffCanevasIdOperations(id);
            setShowOffCanevas(true);
            setIsLoading(true);

            let getForSelect = await Axios.get('/select/getActivePersonnes');
            setPersonnes(getForSelect.data);

            if (mesDroits.montantMaxValidation >= 0) {
                setValue('montantMaxCredit', mesDroits.montantMaxValidation);
            } else {
                setValue('montantMaxCredit', null);
            }

            if (id > 0) {
                let oneOperation = centre.operations.filter((ope) => ope.idOperations == id)[0];
                setValue(
                    'dateOperation',
                    oneOperation.dateOperation ? new Date(oneOperation.dateOperation) : null,
                );
                setValue('libelleOperation', oneOperation.libelleOperation);
                setValue('montantEntrant', oneOperation.montantEntrant);
                setValue('montantSortant', oneOperation.montantSortant);
                setValue('detailsMoyenTransaction', oneOperation.detailsMoyenTransaction);
                setValue('idPersonne', oneOperation.idPersonne);

                if (mesDroits.montantMaxValidation != null) {
                    if (centre.centreDetails.soldeActuel < mesDroits.montantMaxValidation) {
                        if (mesDroits.depasseBudget != true) {
                            setValue(
                                'montantMaxDepense',
                                centre.centreDetails.soldeActuel +
                                    oneOperation.montantSortant -
                                    oneOperation.montantEntrant,
                            );
                        } else {
                            setValue('montantMaxDepense', mesDroits.montantMaxValidation);
                        }
                    } else {
                        setValue('montantMaxDepense', mesDroits.montantMaxValidation);
                    }
                } else {
                    if (mesDroits.depasseBudget != true) {
                        setValue(
                            'montantMaxDepense',
                            centre.centreDetails.soldeActuel +
                                oneOperation.montantSortant -
                                oneOperation.montantEntrant,
                        );
                    } else {
                        setValue('montantMaxDepense', null);
                    }
                }
            } else {
                setValue('idPersonne', HabilitationService.habilitations.idPersonne);
                setValue('dateOperation', new Date());

                if (mesDroits.montantMaxValidation != null) {
                    if (centre.centreDetails.soldeActuel < mesDroits.montantMaxValidation) {
                        if (mesDroits.depasseBudget != true) {
                            setValue('montantMaxDepense', centre.centreDetails.soldeActuel);
                        } else {
                            setValue('montantMaxDepense', mesDroits.montantMaxValidation);
                        }
                    } else {
                        setValue('montantMaxDepense', mesDroits.montantMaxValidation);
                    }
                } else {
                    if (mesDroits.depasseBudget != true) {
                        setValue('montantMaxDepense', centre.centreDetails.soldeActuel);
                    } else {
                        setValue('montantMaxDepense', null);
                    }
                }
            }

            setIsLoading(false);
        } catch (error) {
            console.log(error);
        }
    };
    const ajouterModifierEntree = async (data) => {
        try {
            setIsLoading(true);

            if (offCanevasIdOperations > 0) {
                await Axios.post('/centresCouts/updateOperation', {
                    idOperations: offCanevasIdOperations,
                    idCentreDeCout: idCentreDeCout,
                    dateOperation: data.dateOperation,
                    libelleOperation: data.libelleOperation,
                    montantEntrant: data.montantEntrant,
                    montantSortant: data.montantSortant,
                    detailsMoyenTransaction: data.detailsMoyenTransaction,
                    idPersonne: data.idPersonne,
                });
            } else {
                await Axios.post('/centresCouts/addOperation', {
                    idCentreDeCout: idCentreDeCout,
                    dateOperation: data.dateOperation,
                    libelleOperation: data.libelleOperation,
                    montantEntrant: data.montantEntrant,
                    montantSortant: data.montantSortant,
                    detailsMoyenTransaction: data.detailsMoyenTransaction,
                    idPersonne: data.idPersonne,
                });
            }

            handleCloseOffCanevas();
            recharger();
            setIsLoading(false);
        } catch (error) {
            console.error(error);
        }
    };

    /*Delete*/
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteModalIdOperations, setDeleteModalIdOperations] = useState();

    const handleCloseDeleteModal = () => {
        setDeleteModalIdOperations();
        setShowDeleteModal(false);
        setIsLoading(false);
    };
    const handleShowDeleteModal = (id) => {
        setDeleteModalIdOperations(id);
        setShowDeleteModal(true);
    };

    const supprimerEntree = async () => {
        try {
            setIsLoading(true);

            await Axios.post('/centresCouts/centreCoutsOperationsDelete', {
                idOperations: deleteModalIdOperations,
                idCentreDeCout: idCentreDeCout,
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
                <Modal.Body>{operationCentreCoutsDelete}</Modal.Body>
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

            <Offcanvas
                show={showOffCanevas}
                onHide={handleCloseOffCanevas}
                placement="end"
            >
                <Offcanvas.Header closeButton>
                    <Offcanvas.Title>
                        {offCanevasIdOperations > 0 ? 'Modification' : 'Ajout'} d'une ligne dans le
                        livre de comptes
                    </Offcanvas.Title>
                </Offcanvas.Header>
                <Offcanvas.Body>
                    <Form onSubmit={handleSubmit(ajouterModifierEntree)}>
                        <Form.Group className="mb-3">
                            <Form.Label>Date de la transaction</Form.Label>
                            <DatePicker
                                selected={valeurs.dateOperation}
                                onChange={(date) => setValue('dateOperation', date)}
                                formatWeekDay={(day) => day.slice(0, 3)}
                                className="form-control"
                                placeholderText="Choisir une date et heure"
                                timeIntervals={15}
                                dateFormat="dd/MM/yyyy HH:mm"
                                showTimeSelect
                                fixedHeight
                                locale="fr"
                            />
                            <small className="text-danger">{errors.dateOperation?.message}</small>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Libellé</Form.Label>
                            <Form.Control
                                size="sm"
                                type="text"
                                name="libelleOperation"
                                id="libelleOperation"
                                {...register('libelleOperation')}
                            />
                            <small className="text-danger">
                                {errors.libelleOperation?.message}
                            </small>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Montants</Form.Label>
                            <FloatingLabel
                                controlId="montantSortant"
                                label={
                                    'Montant sortant' +
                                    (valeurs.montantMaxDepense != null
                                        ? ' (Max: ' + valeurs.montantMaxDepense + ' €)'
                                        : '')
                                }
                                className="mb-3"
                            >
                                <Form.Control
                                    size="sm"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    max={valeurs.montantMaxDepense}
                                    name="montantSortant"
                                    {...register('montantSortant')}
                                />
                                <small className="text-danger">
                                    {errors.montantSortant?.message}
                                </small>
                            </FloatingLabel>
                            <FloatingLabel
                                controlId="montantEntrant"
                                label={
                                    'Montant entrant' +
                                    (valeurs.montantMaxCredit != null
                                        ? ' (Max: ' + valeurs.montantMaxCredit + ' €)'
                                        : '')
                                }
                                className="mb-3"
                            >
                                <Form.Control
                                    size="sm"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    max={valeurs.montantMaxCredit}
                                    name="montantEntrant"
                                    {...register('montantEntrant')}
                                />
                                <small className="text-danger">
                                    {errors.montantEntrant?.message}
                                </small>
                            </FloatingLabel>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Personnes responsable de la transaction</Form.Label>
                            <Select
                                id="idPersonne"
                                name="idPersonne"
                                size="sm"
                                classNamePrefix="react-select"
                                closeMenuOnSelect={true}
                                isClearable={true}
                                isSearchable={true}
                                isDisabled={isLoading}
                                placeholder="Aucun élément selectionné"
                                options={personnes}
                                value={personnes.find((c) => c.value === valeurs.idPersonne)}
                                onChange={(val) =>
                                    val != null
                                        ? setValue('idPersonne', val.value)
                                        : setValue('idPersonne', null)
                                }
                            />
                            <small className="text-danger">{errors.idPersonne?.message}</small>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Détails</Form.Label>
                            <Form.Control
                                size="sm"
                                as="textarea"
                                rows={3}
                                name={'detailsMoyenTransaction'}
                                id={'detailsMoyenTransaction'}
                                {...register('detailsMoyenTransaction')}
                            />
                            <small className="text-danger">
                                {errors.detailsMoyenTransaction?.message}
                            </small>
                        </Form.Group>

                        <Button
                            variant="primary"
                            className="me-2 mb-1"
                            type="submit"
                            disabled={isLoading}
                        >
                            {isLoading ? 'Patientez...' : 'Enregistrer'}
                        </Button>
                    </Form>
                </Offcanvas.Body>
            </Offcanvas>

            <GPMtable
                columns={colonnes}
                data={centre.operations}
                topButtonShow={!tabInReadOnly}
                topButton={
                    HabilitationService.habilitations['cout_etreEnCharge'] ? (
                        <>
                            <IconButton
                                icon="plus"
                                size="sm"
                                variant="outline-success"
                                onClick={() => {
                                    handleShowOffCanevas(0);
                                }}
                                disabled={mesDroits == false ? true : false}
                            >
                                Nouvelle operation
                            </IconButton>
                        </>
                    ) : null
                }
            />
        </>
    );
};

export default OneCentreLivre;
