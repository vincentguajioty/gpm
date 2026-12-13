import { useState } from 'react';
import { Card, Modal, Button, Offcanvas, Form } from 'react-bootstrap';
import Flex from 'components/common/Flex';
import FalconCloseButton from 'components/common/FalconCloseButton';
import GPMtable from 'components/gpmTable/gpmTable';
import IconButton from 'components/common/IconButton';
import Select from 'react-select';
import { vhfEquipementsAccessoiresDelete } from 'helpers/deleteModalWarningContent';
import dayjs from 'helpers/dates';

import HabilitationService from 'services/habilitationsService';
import { Axios } from 'helpers/axios';

import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { vhfAccessoiresForm } from 'helpers/yupValidationSchema';

import DatePicker from 'react-datepicker';
import { registerLocale, setDefaultLocale } from 'react-datepicker';
import fr from 'date-fns/locale/fr';
import SoftBadge from 'components/common/SoftBadge';
import { nl2br } from 'helpers/nl2br';
registerLocale('fr', fr);
setDefaultLocale('fr');

/**
 * Carte « Accessoires » d'un équipement radio : libellé, marque et modèle, numéro de série,
 * type, dates d'achat et de mise en service, durée de vie estimée, remarques ; ajout, modification et suppression selon
 * `vhf_equipement_*`.
 *
 * @param {object} props
 * @param {object} props.equipement Équipement chargé (`accessoires`).
 * @param {Function} props.recharger Recharge les données après un enregistrement.
 */
const EquipementVhfAccessoires = ({ equipement, recharger }) => {
    const colonnes = [
        {
            accessorKey: 'libelleVhfAccessoireType',
            header: 'Type',
        },
        {
            accessorKey: 'libelleVhfAccessoire',
            header: 'Libellé',
        },
        {
            accessorKey: 'marqueModeleVhfAccessoire',
            header: 'Marque/Modèle',
        },
        {
            accessorKey: 'SnVhfAccessoire',
            header: 'SN',
        },
        {
            accessorKey: 'remarquesVhfAccessoire',
            header: 'Remarques',
            cell: ({ row, getValue }) => {
                const value = getValue();
                return (
                    <>
                        {nl2br(value)}
                        {value ? <br /> : null}
                        {row.original.dateAchat ? (
                            <SoftBadge className="mt-1 me-1">
                                Achat: {dayjs(row.original.dateAchat).format('DD/MM/YYYY')}
                            </SoftBadge>
                        ) : null}
                        {row.original.dateMiseService ? (
                            <SoftBadge className="mt-1 me-1">
                                Mise en service:{' '}
                                {dayjs(row.original.dateMiseService).format('DD/MM/YYYY')}
                            </SoftBadge>
                        ) : null}
                    </>
                );
            },
        },
        {
            accessorKey: 'actions',
            header: 'Actions',
            cell: ({ row }) => {
                return (
                    <>
                        {HabilitationService.habilitations['vhf_equipement_modification'] ? (
                            <IconButton
                                icon="pen"
                                size="sm"
                                variant="outline-warning"
                                className="me-1"
                                onClick={() => {
                                    handleShowOffCanevas(row.original.idVhfAccessoire);
                                }}
                            />
                        ) : null}
                        {HabilitationService.habilitations['vhf_equipement_suppression'] ? (
                            <IconButton
                                icon="trash"
                                size="sm"
                                variant="outline-danger"
                                className="me-1"
                                onClick={() => {
                                    handleShowDeleteModal(row.original.idVhfAccessoire);
                                }}
                            />
                        ) : null}
                    </>
                );
            },
        },
    ];

    /* FORM */
    const [showOffCanevas, setShowOffCanevas] = useState(false);
    const [offCanevasIdVhfAccessoire, setOffCanevasIdVhfAccessoire] = useState();
    const [isLoading, setIsLoading] = useState(false);
    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        reset,
        control,
    } = useForm({
        resolver: yupResolver(vhfAccessoiresForm),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeurs = useWatch({ control });
    const [types, setTypes] = useState([]);
    const handleCloseOffCanevas = () => {
        setShowOffCanevas(false);
        setOffCanevasIdVhfAccessoire();
        reset();
        setIsLoading(false);
    };
    const handleShowOffCanevas = async (id) => {
        setOffCanevasIdVhfAccessoire(id);

        if (id > 0) {
            let oneItemFromArray = equipement.accessoires.filter(
                (ligne) => ligne.idVhfAccessoire == id,
            )[0];
            setValue('libelleVhfAccessoire', oneItemFromArray.libelleVhfAccessoire);
            setValue('marqueModeleVhfAccessoire', oneItemFromArray.marqueModeleVhfAccessoire);
            setValue('idVhfAccessoireType', oneItemFromArray.idVhfAccessoireType);
            setValue('SnVhfAccessoire', oneItemFromArray.SnVhfAccessoire);
            setValue(
                'dateAchat',
                oneItemFromArray.dateAchat ? new Date(oneItemFromArray.dateAchat) : null,
            );
            setValue(
                'dateMiseService',
                oneItemFromArray.dateMiseService
                    ? new Date(oneItemFromArray.dateMiseService)
                    : null,
            );
            setValue('dureeVieEstimeeJours', oneItemFromArray.dureeVieEstimeeJours);
            setValue('remarquesVhfAccessoire', oneItemFromArray.remarquesVhfAccessoire);
        }

        const getData = await Axios.get('/select/getVHFTypesAccessoires');
        setTypes(getData.data);

        setShowOffCanevas(true);
    };
    const ajouterModifierEntree = async (data) => {
        try {
            setIsLoading(true);

            if (offCanevasIdVhfAccessoire > 0) {
                await Axios.post('/vhf/updateAccessoire', {
                    idVhfAccessoire: offCanevasIdVhfAccessoire,
                    libelleVhfAccessoire: data.libelleVhfAccessoire,
                    marqueModeleVhfAccessoire: data.marqueModeleVhfAccessoire,
                    idVhfAccessoireType: data.idVhfAccessoireType,
                    SnVhfAccessoire: data.SnVhfAccessoire,
                    dateAchat: data.dateAchat,
                    dateMiseService: data.dateMiseService,
                    dureeVieEstimeeJours: data.dureeVieEstimeeJours,
                    remarquesVhfAccessoire: data.remarquesVhfAccessoire,
                });
            } else {
                await Axios.post('/vhf/addAccessoire', {
                    libelleVhfAccessoire: data.libelleVhfAccessoire,
                    marqueModeleVhfAccessoire: data.marqueModeleVhfAccessoire,
                    idVhfAccessoireType: data.idVhfAccessoireType,
                    SnVhfAccessoire: data.SnVhfAccessoire,
                    dateAchat: data.dateAchat,
                    dateMiseService: data.dateMiseService,
                    dureeVieEstimeeJours: data.dureeVieEstimeeJours,
                    remarquesVhfAccessoire: data.remarquesVhfAccessoire,
                    idVhfEquipement: equipement.idVhfEquipement,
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
    const [deleteModalIdVhfAccessoire, setDeleteModalIdVhfAccessoire] = useState();

    const handleCloseDeleteModal = () => {
        setDeleteModalIdVhfAccessoire();
        setShowDeleteModal(false);
        setIsLoading(false);
    };
    const handleShowDeleteModal = (id) => {
        setDeleteModalIdVhfAccessoire(id);
        setShowDeleteModal(true);
    };

    const supprimerEntree = async () => {
        try {
            setIsLoading(true);

            await Axios.post('/vhf/vhfEquipementsAccessoiresDelete', {
                idVhfAccessoire: deleteModalIdVhfAccessoire,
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
                <Modal.Body>{vhfEquipementsAccessoiresDelete}</Modal.Body>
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
                        {offCanevasIdVhfAccessoire > 0 ? 'Modification' : 'Ajout'} d'un accessoire
                        VHF
                    </Offcanvas.Title>
                </Offcanvas.Header>
                <Offcanvas.Body>
                    <Form onSubmit={handleSubmit(ajouterModifierEntree)}>
                        <Form.Group className="mb-3">
                            <Form.Label>Libellé</Form.Label>
                            <Form.Control
                                size="sm"
                                type="text"
                                name="libelleVhfAccessoire"
                                id="libelleVhfAccessoire"
                                {...register('libelleVhfAccessoire')}
                            />
                            <small className="text-danger">
                                {errors.libelleVhfAccessoire?.message}
                            </small>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Marque/Modèle</Form.Label>
                            <Form.Control
                                size="sm"
                                type="text"
                                name="marqueModeleVhfAccessoire"
                                id="marqueModeleVhfAccessoire"
                                {...register('marqueModeleVhfAccessoire')}
                            />
                            <small className="text-danger">
                                {errors.marqueModeleVhfAccessoire?.message}
                            </small>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Numéro de série</Form.Label>
                            <Form.Control
                                size="sm"
                                type="text"
                                name="SnVhfAccessoire"
                                id="SnVhfAccessoire"
                                {...register('SnVhfAccessoire')}
                            />
                            <small className="text-danger">{errors.SnVhfAccessoire?.message}</small>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Type</Form.Label>
                            <Select
                                id="idVhfAccessoireType"
                                name="idVhfAccessoireType"
                                size="sm"
                                classNamePrefix="react-select"
                                closeMenuOnSelect={true}
                                isClearable={true}
                                isSearchable={true}
                                isDisabled={isLoading}
                                placeholder="Aucun type selectionné"
                                options={types}
                                value={types.find((c) => c.value === valeurs.idVhfAccessoireType)}
                                onChange={(val) =>
                                    val != null
                                        ? setValue('idVhfAccessoireType', val.value)
                                        : setValue('idVhfAccessoireType', null)
                                }
                            />
                            <small className="text-danger">
                                {errors.idVhfAccessoireType?.message}
                            </small>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Date d'achat</Form.Label>
                            <br />
                            <DatePicker
                                selected={valeurs.dateAchat}
                                onChange={(date) => setValue('dateAchat', date)}
                                formatWeekDay={(day) => day.slice(0, 3)}
                                className="form-control"
                                placeholderText="Choisir une date"
                                dateFormat="dd/MM/yyyy"
                                fixedHeight
                                locale="fr"
                            />
                            <small className="text-danger">{errors.dateAchat?.message}</small>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Date de mise en service</Form.Label>
                            <br />
                            <DatePicker
                                selected={valeurs.dateMiseService}
                                onChange={(date) => setValue('dateMiseService', date)}
                                formatWeekDay={(day) => day.slice(0, 3)}
                                className="form-control"
                                placeholderText="Choisir une date"
                                dateFormat="dd/MM/yyyy"
                                fixedHeight
                                locale="fr"
                            />
                            <small className="text-danger">{errors.dateMiseService?.message}</small>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Durée de vie estimée (jours)</Form.Label>
                            <Form.Control
                                size="sm"
                                type="text"
                                name="dureeVieEstimeeJours"
                                id="dureeVieEstimeeJours"
                                {...register('dureeVieEstimeeJours')}
                            />
                            <small className="text-danger">
                                {errors.dureeVieEstimeeJours?.message}
                            </small>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Remarques</Form.Label>
                            <Form.Control
                                size="sm"
                                as="textarea"
                                rows={3}
                                name="remarquesVhfAccessoire"
                                id="remarquesVhfAccessoire"
                                {...register('remarquesVhfAccessoire')}
                            />
                            <small className="text-danger">
                                {errors.remarquesVhfAccessoire?.message}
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

            <Card className="mb-3">
                <Card.Header className="p-2 border-bottom">
                    <Flex>
                        <div className="p-2 flex-grow-1">Accessoires</div>
                    </Flex>
                </Card.Header>
                <Card.Body>
                    <GPMtable
                        columns={colonnes}
                        data={equipement.accessoires}
                        topButtonShow={true}
                        topButton={
                            HabilitationService.habilitations['vhf_equipement_ajout'] ? (
                                <IconButton
                                    icon="plus"
                                    size="sm"
                                    variant="outline-success"
                                    onClick={() => {
                                        handleShowOffCanevas(0);
                                    }}
                                >
                                    Nouvel accessoire
                                </IconButton>
                            ) : null
                        }
                    />
                </Card.Body>
            </Card>
        </>
    );
};

export default EquipementVhfAccessoires;
