import { useState } from 'react';
import { Form, Offcanvas, Button, Modal } from 'react-bootstrap';
import FalconCloseButton from 'components/common/FalconCloseButton';
import GPMtable from 'components/gpmTable/gpmTable';
import dayjs from 'helpers/dates';
import IconButton from 'components/common/IconButton';
import Select from 'react-select';
import { vehiculesReleveDelete } from 'helpers/deleteModalWarningContent';

import HabilitationService from 'services/habilitationsService';

import { Axios } from 'helpers/axios';

import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { releveKM } from 'helpers/yupValidationSchema';

import DatePicker from 'react-datepicker';
import { registerLocale, setDefaultLocale } from 'react-datepicker';
import fr from 'date-fns/locale/fr';
registerLocale('fr', fr);
setDefaultLocale('fr');

import VehiculeRelevesKMGraph from './vehiculeRelevesKMGraph';

/**
 * Relevés kilométriques d'un véhicule : graphique ({@link VehiculeRelevesKMGraph}) et tableau, avec ajout,
 * modification et suppression (`vehicules/addReleveKM`, `updateReleveKM`, `deleteReleveKM`, `vehicules_modification`).
 *
 * @param {object} props
 * @param {number|string} props.idVehicule Véhicule.
 * @param {Array<object>} props.relevesKM Relevés.
 * @param {Function} props.recharger Recharge les données après un enregistrement.
 */
const VehiculeRelevesKM = ({ idVehicule, relevesKM, recharger }) => {
    const colonnes = [
        {
            accessorKey: 'dateReleve',
            header: 'Date',
            cell: ({ getValue }) => {
                const value = getValue();
                return dayjs(value).format('DD/MM/YYYY');
            },
        },
        {
            accessorKey: 'releveKilometrique',
            header: 'Relevé',
            cell: ({ getValue }) => {
                const value = getValue();
                return value + ' km';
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
                return row.original.idReleve > 0 ? (
                    <>
                        {HabilitationService.habilitations['vehicules_modification'] ? (
                            <IconButton
                                icon="pen"
                                size="sm"
                                variant="outline-warning"
                                className="me-1"
                                onClick={() => {
                                    handleShowOffCanevas(row.original.idReleve);
                                }}
                            />
                        ) : null}

                        {HabilitationService.habilitations['vehicules_modification'] ? (
                            <IconButton
                                icon="trash"
                                size="sm"
                                variant="outline-danger"
                                className="me-1"
                                onClick={() => {
                                    handleShowDeleteModal(row.original.idReleve);
                                }}
                            />
                        ) : null}
                    </>
                ) : (
                    <i>Relevé fait via une maintenance</i>
                );
            },
        },
    ];

    //formulaire d'ajout
    const [showOffCanevas, setShowOffCanevas] = useState(false);
    const [offCanevasIdReleve, setOffCanevasIdReleve] = useState();
    const [isLoading, setIsLoading] = useState(false);
    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        reset,
        control,
    } = useForm({
        resolver: yupResolver(releveKM),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeurs = useWatch({ control });
    const [personnes, setPersonnes] = useState([]);
    const handleCloseOffCanevas = () => {
        setShowOffCanevas(false);
        setOffCanevasIdReleve();
        reset();
        setIsLoading(false);
    };
    const handleShowOffCanevas = async (id) => {
        setOffCanevasIdReleve(id);

        if (id > 0) {
            let oneItemFromArray = relevesKM.filter((ligne) => ligne.idReleve == id)[0];
            setValue(
                'dateReleve',
                oneItemFromArray.dateReleve ? new Date(oneItemFromArray.dateReleve) : new Date(),
            );
            setValue('releveKilometrique', oneItemFromArray.releveKilometrique);
            setValue('idPersonne', oneItemFromArray.idPersonne);
        } else {
            setValue('dateReleve', new Date());
            setValue('idPersonne', HabilitationService.habilitations.idPersonne);
        }

        const getData = await Axios.get('/select/getActivePersonnes');
        setPersonnes(getData.data);

        setShowOffCanevas(true);
    };
    const ajouterModifierEntree = async (data) => {
        try {
            setIsLoading(true);

            if (offCanevasIdReleve > 0) {
                await Axios.post('/vehicules/updateReleveKM', {
                    idReleve: offCanevasIdReleve,
                    dateReleve: data.dateReleve,
                    releveKilometrique: data.releveKilometrique,
                    idPersonne: data.idPersonne,
                });
            } else {
                await Axios.post('/vehicules/addReleveKM', {
                    dateReleve: data.dateReleve,
                    releveKilometrique: data.releveKilometrique,
                    idPersonne: data.idPersonne,
                    idVehicule: idVehicule,
                });
            }

            handleCloseOffCanevas();
            recharger();
            setIsLoading(false);
        } catch (error) {
            console.error(error);
        }
    };

    /* DELETE */
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteModalIdReleve, setDeleteModalIdReleve] = useState();

    const handleCloseDeleteModal = () => {
        setDeleteModalIdReleve();
        setShowDeleteModal(false);
        setIsLoading(false);
    };
    const handleShowDeleteModal = (id) => {
        setDeleteModalIdReleve(id);
        setShowDeleteModal(true);
    };

    const supprimerEntree = async () => {
        try {
            setIsLoading(true);

            await Axios.post('/vehicules/deleteReleveKM', {
                idReleve: deleteModalIdReleve,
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
            <Offcanvas
                show={showOffCanevas}
                onHide={handleCloseOffCanevas}
                placement="end"
            >
                <Offcanvas.Header closeButton>
                    <Offcanvas.Title>
                        {offCanevasIdReleve > 0 ? 'Modification' : 'Ajout'} d'un relevé kilométrique
                    </Offcanvas.Title>
                </Offcanvas.Header>
                <Offcanvas.Body>
                    <Form onSubmit={handleSubmit(ajouterModifierEntree)}>
                        <Form.Group className="mb-3">
                            <Form.Label>Date</Form.Label>
                            <DatePicker
                                selected={valeurs.dateReleve}
                                onChange={(date) => setValue('dateReleve', date)}
                                formatWeekDay={(day) => day.slice(0, 3)}
                                className="form-control"
                                placeholderText="Choisir une date"
                                dateFormat="dd/MM/yyyy"
                                fixedHeight
                                locale="fr"
                            />
                            <small className="text-danger">{errors.dateReleve?.message}</small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Relevé kilométrique</Form.Label>
                            <Form.Control
                                size="sm"
                                type="number"
                                min="0"
                                name="releveKilometrique"
                                id="releveKilometrique"
                                {...register('releveKilometrique')}
                            />
                            <small className="text-danger">
                                {errors.releveKilometrique?.message}
                            </small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Personne ayant fait le relevé</Form.Label>
                            <Select
                                id="idPersonne"
                                name="idPersonne"
                                size="sm"
                                classNamePrefix="react-select"
                                closeMenuOnSelect={true}
                                isClearable={true}
                                isSearchable={true}
                                isDisabled={isLoading}
                                placeholder="Aucun personne selectionnée"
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
                <Modal.Body>{vehiculesReleveDelete}</Modal.Body>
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

            {relevesKM.length > 2 ? <VehiculeRelevesKMGraph relevesKM={relevesKM} /> : null}

            <GPMtable
                columns={colonnes}
                data={relevesKM}
                topButtonShow={true}
                topButton={
                    HabilitationService.habilitations['vehicules_modification'] ? (
                        <IconButton
                            icon="plus"
                            size="sm"
                            variant="outline-success"
                            onClick={() => {
                                handleShowOffCanevas(0);
                            }}
                        >
                            Nouveau relevé
                        </IconButton>
                    ) : null
                }
            />
        </>
    );
};

export default VehiculeRelevesKM;
