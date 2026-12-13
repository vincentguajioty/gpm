import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { Button, Form, Modal } from 'react-bootstrap';
import FalconCloseButton from 'components/common/FalconCloseButton';
import FalconComponentCard from 'components/common/FalconComponentCard';
import ActionButton from 'components/common/ActionButton';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';
import PageHeader from 'components/common/PageHeader';
import SoftBadge from 'components/common/SoftBadge';
import IconButton from 'components/common/IconButton';
import GPMtable from 'components/gpmTable/gpmTable';
import { profilsDelete } from 'helpers/deleteModalWarningContent';

import HabilitationService from 'services/habilitationsService';

import { Axios } from 'helpers/axios';

import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { profilForm } from 'helpers/yupValidationSchema';
import { nl2br } from 'helpers/nl2br';
import ProfilDroits from './ProfilDroits';
import { CHAMPS_PROFIL } from './droitsProfil';

/**
 * Valeurs du formulaire envoyées au backend (création, modification), dans l'ordre de `CHAMPS_PROFIL`.
 *
 * @param {object} data Valeurs du formulaire.
 * @returns {object}
 */
const champsProfil = (data) =>
    Object.fromEntries(CHAMPS_PROFIL.map((champ) => [champ, data[champ]]));

/**
 * Page `/teamProfils` : profils et leurs habilitations (libellé, Bind DN de l'AD, description, droits par module ;
 * {@link ProfilDroits}) ; ajout, modification (mode édition) et suppression selon `profils_ajout`,
 * `profils_modification`.
 */
const Profils = () => {
    const [readyToDisplay, setReadyToDisplay] = useState(false);
    const [profils, setProfils] = useState([]);

    const initPage = useCallback(async (estActif = () => true) => {
        try {
            const getData = await Axios.get('/profils/getProfils');
            if (!estActif()) {
                return;
            }
            setProfils(getData.data);

            setReadyToDisplay(true);
        } catch (error) {
            console.log(error);
        }
    }, []);

    useChargement(initPage);
    const colonnes = [
        {
            accessorKey: 'libelleProfil',
            header: 'Libellé',
        },
        {
            accessorKey: 'LDAP_BINDDN',
            header: 'Local/AD',
            cell: ({ row }) => {
                return (
                    <SoftBadge
                        bg={row.original.LDAP_BINDDN == null ? 'secondary' : 'info'}
                        className="me-1"
                    >
                        {row.original.LDAP_BINDDN == null
                            ? 'Groupe local'
                            : 'Lié au groupe AD: ' + row.original.LDAP_BINDDN}
                    </SoftBadge>
                );
            },
        },
        {
            accessorKey: 'descriptifProfil',
            header: 'Description',
            cell: ({ getValue }) => {
                const value = getValue();
                return nl2br(value);
            },
        },
        {
            accessorKey: 'actions',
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
                                handleShowEditModal(row.original.idProfil);
                            }}
                        />
                        {HabilitationService?.habilitations?.profils_suppression ? (
                            <IconButton
                                icon="trash"
                                size="sm"
                                variant="outline-danger"
                                className="me-1"
                                onClick={() => {
                                    handleShowDeleteModal(row.original.idProfil);
                                }}
                            />
                        ) : null}
                    </>
                );
            },
        },
    ];

    //formulaire d'ajout et modification
    const [showEditModal, setShowEditModal] = useState(false);
    const [editModalIdProfil, setEditModalIdProfil] = useState();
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
        resolver: yupResolver(profilForm),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeurs = useWatch({ control });
    const handleCloseEditModal = () => {
        setShowEditModal(false);
        reset();
        setEditModalIdProfil();
        setModeEdition(false);
        setIsLoading(false);
    };
    const handleShowEditModal = (idProfil) => {
        setEditModalIdProfil(idProfil);
        if (idProfil > 0) {
            let selected = profils.filter((item) => item.idProfil == idProfil);

            CHAMPS_PROFIL.forEach((champ) => setValue(champ, selected[0][champ]));
        } else {
            setModeEdition(true);
        }

        setShowEditModal(true);
    };
    const ajouterModifierEntree = async (data) => {
        try {
            setIsLoading(true);

            if (editModalIdProfil > 0) {
                await Axios.post('/profils/updateProfil', {
                    idProfil: editModalIdProfil,
                    ...champsProfil(data),
                });
            } else {
                await Axios.post('/profils/addProfil', champsProfil(data));
            }

            handleCloseEditModal();
            setIsLoading(false);
            initPage();
        } catch (error) {
            console.error(error);
        }
    };

    const [modeEdition, setModeEdition] = useState(false);
    const handleEdition = () => {
        setModeEdition(!modeEdition);
    };

    /* DELETE */
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteModalIdProfil, setDeleteModalIdProfil] = useState();

    const handleCloseDeleteModal = () => {
        setDeleteModalIdProfil();
        setShowDeleteModal(false);
        setIsLoading(false);
    };
    const handleShowDeleteModal = (id) => {
        setDeleteModalIdProfil(id);
        setShowDeleteModal(true);
    };

    const supprimerEntree = async () => {
        try {
            setIsLoading(true);

            await Axios.post('/profils/deleteProfil', {
                idProfil: deleteModalIdProfil,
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
                preTitle="Attention - Zone de paramétrage"
                title="Gestion des profils et habilitations"
                className="mb-3"
            />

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
                <Modal.Body>{profilsDelete}</Modal.Body>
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

            <Modal
                show={showEditModal}
                onHide={handleCloseEditModal}
                backdrop="static"
                keyboard={false}
                fullscreen
            >
                <Modal.Header>
                    <Modal.Title>
                        {editModalIdProfil > 0
                            ? 'Modification de ' + valeurs.libelleProfil
                            : "Création d'un profil"}
                    </Modal.Title>
                    <FalconCloseButton onClick={handleCloseEditModal} />
                </Modal.Header>
                <Modal.Body>
                    <Form onSubmit={handleSubmit(ajouterModifierEntree)}>
                        <Form.Check
                            type="switch"
                            id="defaultSwitch"
                            label="Accéder au mode édition"
                            onChange={handleEdition}
                            checked={modeEdition}
                            disabled={!HabilitationService.habilitations['profils_modification']}
                        />

                        <Form.Group className="mb-3">
                            <Form.Label>Libellé du profil</Form.Label>
                            <Form.Control
                                type="text"
                                name="libelleProfil"
                                id="libelleProfil"
                                {...register('libelleProfil')}
                                disabled={!modeEdition}
                            />
                            <small className="text-danger">{errors.libelleProfil?.message}</small>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Bind DN (lien avec l'AD)</Form.Label>
                            <Form.Control
                                type="text"
                                name="LDAP_BINDDN"
                                id="LDAP_BINDDN"
                                {...register('LDAP_BINDDN')}
                                disabled={!modeEdition}
                            />
                            <small className="text-danger">{errors.LDAP_BINDDN?.message}</small>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Description</Form.Label>
                            <Form.Control
                                size="sm"
                                as="textarea"
                                rows={3}
                                name={'descriptifProfil'}
                                id={'descriptifProfil'}
                                {...register('descriptifProfil')}
                                disabled={!modeEdition}
                            />
                            <small className="text-danger">
                                {errors.descriptifProfil?.message}
                            </small>
                        </Form.Group>

                        <ProfilDroits
                            modeEdition={modeEdition}
                            valeurs={valeurs}
                            setValue={setValue}
                            getValues={getValues}
                        />

                        {modeEdition ? (
                            <Button
                                variant="primary"
                                className="me-2 mb-1"
                                type="submit"
                                disabled={isLoading}
                            >
                                {isLoading ? 'Patientez...' : 'Enregistrer'}
                            </Button>
                        ) : null}
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        variant="secondary"
                        onClick={handleCloseEditModal}
                    >
                        Annuler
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
                            data={profils}
                            topButtonShow={true}
                            topButton={
                                HabilitationService.habilitations['profils_ajout'] ? (
                                    <IconButton
                                        icon="plus"
                                        size="sm"
                                        variant="outline-success"
                                        onClick={() => {
                                            handleShowEditModal(0);
                                        }}
                                    >
                                        Nouveau profil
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

export default Profils;
