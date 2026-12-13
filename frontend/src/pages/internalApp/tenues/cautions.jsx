import { useState, useEffect, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { Offcanvas, Button, Form, Table, Modal } from 'react-bootstrap';
import FalconCloseButton from 'components/common/FalconCloseButton';
import FalconComponentCard from 'components/common/FalconComponentCard';
import ActionButton from 'components/common/ActionButton';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';
import PageHeader from 'components/common/PageHeader';
import SoftBadge from 'components/common/SoftBadge';
import IconButton from 'components/common/IconButton';
import GPMtable from 'components/gpmTable/gpmTable';
import dayjs from 'helpers/dates';
import Select from 'react-select';
import { cautionsDelete } from 'helpers/deleteModalWarningContent';

import HabilitationService from 'services/habilitationsService';

import { Axios } from 'helpers/axios';

import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { cautionsForm } from 'helpers/yupValidationSchema';

import DatePicker from 'react-datepicker';
import { registerLocale, setDefaultLocale } from 'react-datepicker';
import fr from 'date-fns/locale/fr';
registerLocale('fr', fr);
setDefaultLocale('fr');

/**
 * Page `/tenuesCautions` : cautions financières des personnes équipées — émetteur (personne connue ou nom et mail),
 * montant, dates d'émission et d'expiration, détails du paiement ; ajout, modification et suppression selon
 * `tenues_ajout`, `cautions_modification`, `cautions_suppression`.
 */
const Cautions = () => {
    const [readyToDisplay, setReadyToDisplay] = useState(false);
    const [cautions, setCautions] = useState([]);
    const [cautionsRow, setCautionsRow] = useState([]);

    const initPage = useCallback(async (estActif = () => true) => {
        try {
            const getData = await Axios.get('/tenues/getCautions');
            if (!estActif()) {
                return;
            }
            setCautions(getData.data);
            const getRowData = await Axios.get('/tenues/getCautionsRow');
            if (!estActif()) {
                return;
            }
            setCautionsRow(getRowData.data);

            setReadyToDisplay(true);
        } catch (error) {
            console.log(error);
        }
    }, []);

    useChargement(initPage);

    const colonnes = [
        {
            accessorKey: 'nomPrenomExterne',
            header: 'Personne',
            cell: ({ row, getValue }) => {
                const value = getValue();
                return (
                    <>
                        {value}
                        {row.original.mailExterne != null ? (
                            <>
                                <br />
                                <SoftBadge bg="info">{row.original.mailExterne}</SoftBadge>
                            </>
                        ) : null}
                    </>
                );
            },
        },
        {
            accessorKey: 'cautions',
            header: 'Cautions',
            cell: ({ getValue }) => {
                const value = getValue();
                return (
                    <Table
                        className="fs--1 mt-3"
                        size="sm"
                        responsive
                    >
                        <thead>
                            <tr>
                                <th>Emission</th>
                                <th>Expiration</th>
                                <th>Montant</th>
                                <th>Détails</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {value.map((caution) => {
                                return (
                                    <tr key={caution.idCaution}>
                                        <td>
                                            {dayjs(caution.dateEmissionCaution).format(
                                                'DD/MM/YYYY',
                                            )}
                                        </td>
                                        <td>
                                            {caution.dateExpirationCaution != null ? (
                                                new Date(caution.dateExpirationCaution) <
                                                new Date() ? (
                                                    <SoftBadge bg="danger">
                                                        {dayjs(
                                                            caution.dateExpirationCaution,
                                                        ).format('DD/MM/YYYY')}
                                                    </SoftBadge>
                                                ) : (
                                                    <SoftBadge bg="success">
                                                        {dayjs(
                                                            caution.dateExpirationCaution,
                                                        ).format('DD/MM/YYYY')}
                                                    </SoftBadge>
                                                )
                                            ) : null}
                                        </td>
                                        <td>{caution.montantCaution} €</td>
                                        <td>{caution.detailsMoyenPaiement}</td>
                                        <td>
                                            {HabilitationService.habilitations[
                                                'cautions_modification'
                                            ] ? (
                                                <IconButton
                                                    icon="pen"
                                                    size="sm"
                                                    variant="outline-warning"
                                                    className="me-1"
                                                    onClick={() => {
                                                        handleShowOffCanevas(caution.idCaution);
                                                    }}
                                                />
                                            ) : null}
                                            {HabilitationService.habilitations[
                                                'cautions_suppression'
                                            ] ? (
                                                <IconButton
                                                    icon="trash"
                                                    size="sm"
                                                    variant="outline-danger"
                                                    className="me-1"
                                                    onClick={() => {
                                                        handleShowDeleteModal(caution.idCaution);
                                                    }}
                                                />
                                            ) : null}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </Table>
                );
            },
        },
    ];

    //formulaire d'ajout
    const [showOffCanevas, setShowOffCanevas] = useState(false);
    const [offCanevasIdCaution, setOffCanevasIdCaution] = useState();
    const [isLoading, setIsLoading] = useState(false);
    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        reset,
        control,
        getValues,
    } = useForm({
        resolver: yupResolver(cautionsForm),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeurs = useWatch({ control });
    const [personnesExternes, setPersonnesExternes] = useState([]);
    const handleCloseOffCanevas = () => {
        setShowOffCanevas(false);
        setOffCanevasIdCaution();
        reset();
        setIsLoading(false);
    };
    const handleShowOffCanevas = async (id) => {
        setOffCanevasIdCaution(id);

        if (id > 0) {
            let oneItemFromArray = cautionsRow.filter((ligne) => ligne.idCaution == id)[0];
            setValue('nomPrenomExterne', oneItemFromArray.nomPrenomExterne);
            setValue('mailExterne', oneItemFromArray.mailExterne);
            setValue('idExterne', oneItemFromArray.idExterne);
            setValue('personneConnue', true);
            setValue('montantCaution', oneItemFromArray.montantCaution);
            setValue(
                'dateEmissionCaution',
                oneItemFromArray.dateEmissionCaution != null
                    ? new Date(oneItemFromArray.dateEmissionCaution)
                    : null,
            );
            setValue(
                'dateExpirationCaution',
                oneItemFromArray.dateExpirationCaution != null
                    ? new Date(oneItemFromArray.dateExpirationCaution)
                    : null,
            );
            setValue('detailsMoyenPaiement', oneItemFromArray.detailsMoyenPaiement);
        } else {
            setValue('dateEmissionCaution', new Date());
            setValue('personneConnue', false);
        }

        let getData = await Axios.get('/tenues/getPersonnesSuggested');
        setPersonnesExternes(getData.data);

        setValue('initialLoadOver', true);
        setShowOffCanevas(true);
    };
    const ajouterModifierEntree = async (data) => {
        try {
            setIsLoading(true);

            if (offCanevasIdCaution > 0) {
                await Axios.post('/tenues/updateCautions', {
                    idCaution: offCanevasIdCaution,
                    nomPrenomExterne: data.nomPrenomExterne,
                    mailExterne: data.mailExterne,
                    idExterne: data.idExterne,
                    montantCaution: data.montantCaution,
                    dateEmissionCaution: data.dateEmissionCaution,
                    dateExpirationCaution: data.dateExpirationCaution,
                    detailsMoyenPaiement: data.detailsMoyenPaiement,
                });
            } else {
                await Axios.post('/tenues/addCautions', {
                    nomPrenomExterne: data.nomPrenomExterne,
                    mailExterne: data.mailExterne,
                    idExterne: data.idExterne,
                    montantCaution: data.montantCaution,
                    dateEmissionCaution: data.dateEmissionCaution,
                    dateExpirationCaution: data.dateExpirationCaution,
                    detailsMoyenPaiement: data.detailsMoyenPaiement,
                });
            }

            handleCloseOffCanevas();
            initPage();
            setIsLoading(false);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        if (getValues('initialLoadOver') && getValues('initialLoadOver') == true) {
            if (
                getValues('idExterne') &&
                getValues('idExterne') != null &&
                getValues('idExterne') != 0
            ) {
                let personneSelectionnee = personnesExternes.filter(
                    (perso) => perso.idExterne == getValues('idExterne'),
                );
                setValue('nomPrenomExterne', personneSelectionnee[0].nomPrenomExterne || null);
                setValue('mailExterne', personneSelectionnee[0].mailExterne || null);
                setValue('personneConnue', true);
            } else {
                setValue('personneConnue', false);
                setValue('idExterne', null);
                setValue('nomPrenomExterne', null);
                setValue('mailExterne', null);
            }
        }
    }, [valeurs.idExterne, personnesExternes, getValues, setValue]);

    useEffect(() => {
        if (getValues('initialLoadOver') && getValues('initialLoadOver') == true) {
            if (
                getValues('nomPrenomExterne') &&
                getValues('nomPrenomExterne') != null &&
                getValues('nomPrenomExterne') != ''
            ) {
                let personnesChercheesSurNom = personnesExternes.filter(
                    (perso) => perso.nomPrenomExterne == getValues('nomPrenomExterne'),
                );
                if (personnesChercheesSurNom.length > 0) {
                    let personnesChercheesSurMail = personnesChercheesSurNom.filter(
                        (perso) => perso.mailExterne == getValues('mailExterne'),
                    );
                    if (personnesChercheesSurMail.length == 1) {
                        setValue('idExterne', personnesChercheesSurMail[0].idExterne);
                    } else {
                        setValue('idExterne', null);
                    }
                } else {
                    setValue('idExterne', null);
                }
            } else {
                setValue('idExterne', null);
                setValue('mailExterne', null);
            }
        }
    }, [valeurs.nomPrenomExterne, valeurs.mailExterne, personnesExternes, getValues, setValue]);

    /* DELETE */
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteModalIdCaution, setDeleteModalIdCaution] = useState();

    const handleCloseDeleteModal = () => {
        setDeleteModalIdCaution();
        setShowDeleteModal(false);
        setIsLoading(false);
    };
    const handleShowDeleteModal = (id) => {
        setDeleteModalIdCaution(id);
        setShowDeleteModal(true);
    };

    const supprimerEntree = async () => {
        try {
            setIsLoading(true);

            await Axios.post('/tenues/deleteCautions', {
                idCaution: deleteModalIdCaution,
            });

            initPage();
            handleCloseDeleteModal();
            setIsLoading(false);
        } catch (e) {
            console.log(e);
        }
    };

    return (
        <>
            <PageHeader
                preTitle="Gestion des tenues"
                title="Cautions"
                className="mb-3"
            />

            <Offcanvas
                show={showOffCanevas}
                onHide={handleCloseOffCanevas}
                placement="end"
            >
                <Offcanvas.Header closeButton>
                    <Offcanvas.Title>
                        {offCanevasIdCaution > 0 ? 'Modification' : 'Ajout'} d'une caution
                        financière
                    </Offcanvas.Title>
                </Offcanvas.Header>
                <Offcanvas.Body>
                    <Form onSubmit={handleSubmit(ajouterModifierEntree)}>
                        <Form.Group className="mb-3">
                            <Form.Label>
                                Emise par{' '}
                                <SoftBadge bg={valeurs.personneConnue ? 'success' : 'warning'}>
                                    {valeurs.personneConnue ? 'Personne connue' : 'Inconnu'}
                                </SoftBadge>
                            </Form.Label>
                            <Select
                                id="idExterne"
                                name="idExterne"
                                size="sm"
                                classNamePrefix="react-select"
                                closeMenuOnSelect={true}
                                isClearable={true}
                                isSearchable={true}
                                isDisabled={isLoading}
                                placeholder="Aucune personne connue selectionnée"
                                options={personnesExternes}
                                value={personnesExternes.find((c) => c.value === valeurs.idExterne)}
                                onChange={(val) =>
                                    val != null
                                        ? setValue('idExterne', val.value)
                                        : setValue('idExterne', null)
                                }
                            />
                            <small className="text-danger">{errors.idExterne?.message}</small>

                            <Form.Control
                                size="sm"
                                type="text"
                                name="nomPrenomExterne"
                                id="nomPrenomExterne"
                                {...register('nomPrenomExterne')}
                                placeholder="NOM Prénom"
                            />
                            <small className="text-danger">
                                {errors.nomPrenomExterne?.message}
                            </small>
                            <Form.Control
                                size="sm"
                                type="text"
                                name="mailExterne"
                                id="mailExterne"
                                {...register('mailExterne')}
                                placeholder="Mail"
                            />
                            <small className="text-danger">{errors.mailExterne?.message}</small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Montant (€)</Form.Label>
                            <Form.Control
                                size="sm"
                                type="number"
                                min="0"
                                step="0.01"
                                name="montantCaution"
                                id="montantCaution"
                                {...register('montantCaution')}
                            />
                            <small className="text-danger">{errors.montantCaution?.message}</small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Date d'emission</Form.Label>
                            <DatePicker
                                selected={valeurs.dateEmissionCaution}
                                onChange={(date) => setValue('dateEmissionCaution', date)}
                                formatWeekDay={(day) => day.slice(0, 3)}
                                className="form-control"
                                placeholderText="Choisir une date"
                                dateFormat="dd/MM/yyyy"
                                fixedHeight
                                locale="fr"
                            />
                            <small className="text-danger">
                                {errors.dateEmissionCaution?.message}
                            </small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Date d'expiration</Form.Label>
                            <DatePicker
                                selected={valeurs.dateExpirationCaution}
                                onChange={(date) => setValue('dateExpirationCaution', date)}
                                formatWeekDay={(day) => day.slice(0, 3)}
                                className="form-control"
                                placeholderText="Choisir une date"
                                dateFormat="dd/MM/yyyy"
                                fixedHeight
                                locale="fr"
                            />
                            <small className="text-danger">
                                {errors.dateExpirationCaution?.message}
                            </small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Détails</Form.Label>
                            <Form.Control
                                size="sm"
                                type="text"
                                name="detailsMoyenPaiement"
                                id="detailsMoyenPaiement"
                                {...register('detailsMoyenPaiement')}
                            />
                            <small className="text-danger">
                                {errors.detailsMoyenPaiement?.message}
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
                <Modal.Body>{cautionsDelete}</Modal.Body>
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
                            data={cautions}
                            topButtonShow={true}
                            topButton={
                                HabilitationService.habilitations['tenues_ajout'] ? (
                                    <IconButton
                                        icon="plus"
                                        size="sm"
                                        variant="outline-success"
                                        onClick={() => {
                                            handleShowOffCanevas(0);
                                        }}
                                    >
                                        Nouvelle caution
                                    </IconButton>
                                ) : null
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

export default Cautions;
