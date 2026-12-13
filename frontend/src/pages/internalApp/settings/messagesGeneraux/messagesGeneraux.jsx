import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { Offcanvas, Button, Form, Modal } from 'react-bootstrap';
import FalconCloseButton from 'components/common/FalconCloseButton';
import FalconComponentCard from 'components/common/FalconComponentCard';
import ActionButton from 'components/common/ActionButton';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';
import PageHeader from 'components/common/PageHeader';
import SoftBadge from 'components/common/SoftBadge';
import IconButton from 'components/common/IconButton';
import GPMtable from 'components/gpmTable/gpmTable';
import { Alert } from 'react-bootstrap';
import { nl2br } from 'helpers/nl2br';
import Select from 'react-select';
import { messagesDelete } from 'helpers/deleteModalWarningContent';

import HabilitationService from 'services/habilitationsService';

import { Axios } from 'helpers/axios';

import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { messagesGenerauxForm } from 'helpers/yupValidationSchema';

/**
 * Page `/teamMessages` : messages généraux affichés sur l'accueil (type, texte, et public ou non : affiché aussi
 * dans l'espace public) ; ajout, modification et suppression selon `messages_ajout`, `messages_suppression`.
 */
const MessagesGeneraux = () => {
    const [readyToDisplay, setReadyToDisplay] = useState(false);
    const [messages, setMessages] = useState([]);

    const initPage = useCallback(async (estActif = () => true) => {
        try {
            const getData = await Axios.get('/messagesGeneraux/getAllMessages');
            if (!estActif()) {
                return;
            }
            setMessages(getData.data);

            setReadyToDisplay(true);
        } catch (error) {
            console.log(error);
        }
    }, []);

    useChargement(initPage);

    const colonnes = [
        {
            accessorKey: 'redacteur',
            header: 'Rédacteur',
            cell: ({ row }) => {
                return row.original.prenomPersonne + ' ' + row.original.nomPersonne;
            },
        },
        {
            accessorKey: 'corpsMessage',
            header: 'Message',
            cell: ({ row, getValue }) => {
                const value = getValue();
                return <Alert variant={row.original.couleurMessageType}>{nl2br(value)}</Alert>;
            },
        },
        {
            accessorKey: 'isPublic',
            header: 'Public',
            cell: ({ row }) => {
                return row.original.isPublic == true ? (
                    <SoftBadge bg="warning">Public</SoftBadge>
                ) : (
                    <SoftBadge bg="secondary">Privé</SoftBadge>
                );
            },
        },
        {
            accessorKey: 'actions',
            header: 'Actions',
            cell: ({ row }) => {
                return (
                    <>
                        {HabilitationService.habilitations['messages_ajout'] ? (
                            <IconButton
                                icon="pen"
                                size="sm"
                                variant="warning"
                                className="me-1"
                                onClick={() => {
                                    handleShowOffCanevas(row.original.idMessage);
                                }}
                            />
                        ) : null}

                        {HabilitationService.habilitations['messages_suppression'] ? (
                            <IconButton
                                icon="trash"
                                size="sm"
                                variant="danger"
                                className="me-1"
                                onClick={() => {
                                    handleShowDeleteModal(row.original.idMessage);
                                }}
                            />
                        ) : null}
                    </>
                );
            },
        },
    ];

    //formulaire d'ajout
    const [typesMessages, setTypesMessages] = useState([]);
    const [showOffCanevas, setShowOffCanevas] = useState(false);
    const [offCanevasIdMessage, setOffCanevasIdMessage] = useState(false);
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
        resolver: yupResolver(messagesGenerauxForm),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeurs = useWatch({ control });
    const handleCloseOffCanevas = () => {
        setShowOffCanevas(false);
        setOffCanevasIdMessage();
        reset();
        setIsLoading(false);
    };
    const handleShowOffCanevas = async (id) => {
        setOffCanevasIdMessage(id);
        if (id > 0) {
            let tempArray = messages.filter((mess) => mess.idMessage == id);
            setValue('corpsMessage', tempArray[0].corpsMessage);
            setValue('idMessageType', tempArray[0].idMessageType);
            setValue('isPublic', tempArray[0].isPublic);
        }
        let result = await Axios.get('/select/getMessagesTypes');
        setTypesMessages(result.data);

        setShowOffCanevas(true);
    };
    const ajouterModifierEntree = async (data) => {
        try {
            setIsLoading(true);

            if (offCanevasIdMessage > 0) {
                await Axios.post('/messagesGeneraux/updateMessage', {
                    corpsMessage: data.corpsMessage,
                    idMessageType: data.idMessageType,
                    isPublic: data.isPublic || false,
                    idMessage: offCanevasIdMessage,
                });
            } else {
                await Axios.post('/messagesGeneraux/addMessage', {
                    corpsMessage: data.corpsMessage,
                    idMessageType: data.idMessageType,
                    isPublic: data.isPublic || false,
                });
            }

            initPage();
            handleCloseOffCanevas();
            setIsLoading(false);
        } catch (error) {
            console.error(error);
        }
    };

    /* DELETE */
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteModalIdMessage, setDeleteModalIdMessage] = useState();

    const handleCloseDeleteModal = () => {
        setDeleteModalIdMessage();
        setShowDeleteModal(false);
        setIsLoading(false);
    };
    const handleShowDeleteModal = (id) => {
        setDeleteModalIdMessage(id);
        setShowDeleteModal(true);
    };

    const supprimerEntree = async () => {
        try {
            setIsLoading(true);

            await Axios.post('/messagesGeneraux/deleteMessage', {
                idMessage: deleteModalIdMessage,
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
                preTitle="Gestion d'équipe"
                title="Messages généraux"
                className="mb-3"
            />

            <Offcanvas
                show={showOffCanevas}
                onHide={handleCloseOffCanevas}
                placement="end"
            >
                <Offcanvas.Header closeButton>
                    <Offcanvas.Title>
                        {offCanevasIdMessage > 0 ? "Modification d'un" : 'Nouveau'} message général
                    </Offcanvas.Title>
                </Offcanvas.Header>
                <Offcanvas.Body>
                    <Form onSubmit={handleSubmit(ajouterModifierEntree)}>
                        <Form.Group className="mb-3">
                            <Form.Label>Type</Form.Label>
                            <Select
                                id="idMessageType"
                                name="idMessageType"
                                size="sm"
                                classNamePrefix="react-select"
                                closeMenuOnSelect={true}
                                isClearable={true}
                                isSearchable={false}
                                isDisabled={isLoading}
                                placeholder="Selectionner un type"
                                options={typesMessages}
                                value={typesMessages.find((c) => c.value === valeurs.idMessageType)}
                                onChange={(val) =>
                                    val != null
                                        ? setValue('idMessageType', val.value)
                                        : setValue('idMessageType', null)
                                }
                            />
                            <small className="text-danger">{errors.idMessageType?.message}</small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Message</Form.Label>
                            <Form.Control
                                size="sm"
                                as="textarea"
                                rows={3}
                                name={'corpsMessage'}
                                id={'corpsMessage'}
                                {...register('corpsMessage')}
                            />
                            <small className="text-danger">{errors.corpsMessage?.message}</small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Message public</Form.Label>
                            <Form.Check
                                type="switch"
                                id="isPublic"
                                name="isPublic"
                                label="Afficher sur les pages non-authentifiées"
                                checked={!!valeurs.isPublic}
                                onChange={() => {
                                    setValue('isPublic', !getValues('isPublic'));
                                }}
                            />
                            <small className="text-danger">{errors.isPublic?.message}</small>
                        </Form.Group>
                        <Button
                            variant="primary"
                            className="me-2 mb-1"
                            type="submit"
                            disabled={isLoading}
                        >
                            {isLoading
                                ? 'Patientez...'
                                : offCanevasIdMessage > 0
                                  ? 'Modifier'
                                  : 'Ajouter'}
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
                <Modal.Body>{messagesDelete}</Modal.Body>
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
                            data={messages}
                            topButtonShow={true}
                            topButton={
                                HabilitationService.habilitations['messages_ajout'] ? (
                                    <IconButton
                                        icon="plus"
                                        size="sm"
                                        variant="outline-success"
                                        onClick={() => {
                                            handleShowOffCanevas(0);
                                        }}
                                    >
                                        Nouveau message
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

export default MessagesGeneraux;
