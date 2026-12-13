import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Modal, Button, Table, Form } from 'react-bootstrap';
import FalconCloseButton from 'components/common/FalconCloseButton';
import IconButton from 'components/common/IconButton';
import dayjs from 'helpers/dates';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';
import Select from 'react-select';
import { reserveInventaireDelete } from 'helpers/deleteModalWarningContent';

import { Axios } from 'helpers/axios';
import HabilitationService from 'services/habilitationsService';

import GPMtable from 'components/gpmTable/gpmTable';

import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { reservesStartInventaireModal } from 'helpers/yupValidationSchema';

import DatePicker from 'react-datepicker';
import { registerLocale, setDefaultLocale } from 'react-datepicker';
import fr from 'date-fns/locale/fr';
import { nl2br } from 'helpers/nl2br';
registerLocale('fr', fr);
setDefaultLocale('fr');

/**
 * Inventaires d'un conteneur : détail d'un inventaire passé, suppression (`reserve_suppression`), rejoindre
 * l'inventaire en cours, ou en démarrer un (responsable ; `reserves/startInventaire`, `reserve_modification`).
 *
 * @param {object} props
 * @param {number|string} props.idConteneur Conteneur.
 * @param {boolean} props.inventaireEnCours Un inventaire est en cours.
 * @param {Array<object>} props.inventaires Inventaires du conteneur.
 * @param {Function} props.recharger Recharge les données après un enregistrement.
 */
const ConteneurInventairesTable = ({ idConteneur, inventaireEnCours, inventaires, recharger }) => {
    const navigate = useNavigate();

    const colonnes = [
        {
            accessorKey: 'dateInventaire',
            header: 'Date',
            cell: ({ getValue }) => {
                const value = getValue();
                return dayjs(value).format('DD/MM/YYYY');
            },
        },
        {
            accessorKey: 'idPersonne',
            header: 'Réalisé par',
            cell: ({ row }) => {
                return row.original.nomPersonne + ' ' + row.original.prenomPersonne;
            },
        },
        {
            accessorKey: 'commentairesInventaire',
            header: 'Commentaires',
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
                        {row.original.inventaireEnCours && inventaireEnCours ? (
                            <IconButton
                                icon="binoculars"
                                size="sm"
                                variant="warning"
                                className="me-1"
                                onClick={() => {
                                    navigate(
                                        '/inventaireReserveEnCours/' +
                                            row.original.idReserveInventaire,
                                    );
                                }}
                            >
                                Rejoindre l'inventaire en cours
                            </IconButton>
                        ) : (
                            <>
                                <IconButton
                                    icon="eye"
                                    size="sm"
                                    variant="outline-info"
                                    className="me-1"
                                    onClick={() => {
                                        handleShowDetailsModal(row.original.idReserveInventaire);
                                    }}
                                />

                                {HabilitationService.habilitations['reserve_suppression'] ? (
                                    <IconButton
                                        icon="trash"
                                        size="sm"
                                        variant="outline-danger"
                                        className="me-1"
                                        onClick={() => {
                                            handleShowDeleteModal(row.original.idReserveInventaire);
                                        }}
                                    />
                                ) : null}
                            </>
                        )}
                    </>
                );
            },
        },
    ];
    // Inventaire en cours, déduit de la liste (avant : état recopié dans deux effets)
    const idReserveInventaireEnCours = inventaires.findLast(
        (item) => item.inventaireEnCours,
    )?.idReserveInventaire;

    /* DELETE */
    const [isLoading, setIsLoading] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteModalIdReserveInventaire, setDeleteModalIdReserveInventaire] = useState();

    const handleCloseDeleteModal = () => {
        setDeleteModalIdReserveInventaire();
        setShowDeleteModal(false);
        setIsLoading(false);
    };
    const handleShowDeleteModal = (id) => {
        setDeleteModalIdReserveInventaire(id);
        setShowDeleteModal(true);
    };

    const supprimerEntree = async () => {
        try {
            setIsLoading(true);

            await Axios.post('/reserves/reserveInventaireDelete', {
                idReserveInventaire: deleteModalIdReserveInventaire,
            });

            recharger();
            handleCloseDeleteModal();
            setIsLoading(false);
        } catch (e) {
            console.log(e);
        }
    };

    /* DETAILS */
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [inventaire, setInventaire] = useState([]);
    const inventaireColonnes = [
        {
            accessorKey: 'libelleMateriel',
            header: 'Matériel',
        },
        {
            accessorKey: 'libelleCategorie',
            header: 'Catégorie',
        },
        {
            accessorKey: 'quantiteInventaire',
            header: 'Quantité',
        },
        {
            accessorKey: 'peremptionInventaire',
            header: 'Péremption',
            cell: ({ getValue }) => {
                const value = getValue();
                return value ? dayjs(value).format('DD/MM/YYYY') : null;
            },
        },
    ];
    const handleCloseDetailsModal = () => {
        setShowDetailsModal(false);
        setIsLoading(false);
        setInventaire([]);
    };
    const handleShowDetailsModal = async (id) => {
        try {
            setIsLoading(true);
            setShowDetailsModal(true);

            const getInventaire = await Axios.post('/reserves/getOneInventaireForDisplay', {
                idReserveInventaire: id,
            });
            setInventaire(getInventaire.data);

            setIsLoading(false);
        } catch (error) {
            console.log(error);
        }
    };

    /* START NOUVEL INVENTAIRE */
    const [showStartModal, setShowStartModal] = useState(false);
    const [personnes, setPersonnes] = useState([]);
    const {
        handleSubmit,
        formState: { errors },
        setValue,
        control,
        getValues,
    } = useForm({
        resolver: yupResolver(reservesStartInventaireModal),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeurs = useWatch({ control });
    const handleCloseStartModal = () => {
        setShowStartModal(false);
        setIsLoading(false);
    };
    const handleShowStartModal = async () => {
        try {
            setIsLoading(true);
            setShowStartModal(true);

            setValue('dateInventaire', new Date());
            setValue('idPersonne', HabilitationService.habilitations.idPersonne);
            setValue('isLastInventaire', true);

            let getData = await Axios.get('/select/getActivePersonnes');
            setPersonnes(getData.data);

            setIsLoading(false);
        } catch (error) {
            console.log(error);
        }
    };
    const startInventaire = async (data) => {
        try {
            setIsLoading(true);

            const response = await Axios.post('/reserves/startInventaire', {
                idConteneur: idConteneur,
                dateInventaire: data.dateInventaire,
                idPersonne: data.idPersonne,
                isLastInventaire: data.isLastInventaire,
            });

            let idTarget = response.data.idReserveInventaire;
            navigate('/inventaireReserveEnCours/' + idTarget);

            setIsLoading(false);
        } catch (error) {
            console.log(error);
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
                <Modal.Body>{reserveInventaireDelete}</Modal.Body>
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
                show={showDetailsModal}
                onHide={handleCloseDetailsModal}
                backdrop="static"
                keyboard={false}
                size="lg"
            >
                <Modal.Header>
                    <Modal.Title>Détails de l'inventaire</Modal.Title>
                    <FalconCloseButton onClick={handleCloseDetailsModal} />
                </Modal.Header>
                <Modal.Body>
                    {showDetailsModal ? (
                        isLoading ? (
                            <LoaderInfiniteLoop />
                        ) : (
                            <>
                                <Table
                                    className="fs--1 mt-3"
                                    size="sm"
                                    responsive
                                >
                                    <tbody>
                                        <tr>
                                            <th
                                                className="bg-100"
                                                style={{ width: '30%' }}
                                            >
                                                Lot
                                            </th>
                                            <td>{inventaire.inventaire.libelleConteneur}</td>
                                        </tr>
                                        <tr>
                                            <th
                                                className="bg-100"
                                                style={{ width: '30%' }}
                                            >
                                                Date de l'inventaire
                                            </th>
                                            <td>
                                                {dayjs(inventaire.inventaire.dateInventaire).format(
                                                    'DD/MM/YYYY',
                                                )}
                                            </td>
                                        </tr>
                                        <tr>
                                            <th
                                                className="bg-100"
                                                style={{ width: '30%' }}
                                            >
                                                Réalisé par
                                            </th>
                                            <td>
                                                {inventaire.inventaire.prenomPersonne}{' '}
                                                {inventaire.inventaire.nomPersonne}
                                            </td>
                                        </tr>
                                        <tr>
                                            <th
                                                className="bg-100"
                                                style={{ width: '30%' }}
                                            >
                                                Remarques
                                            </th>
                                            <td>
                                                {nl2br(
                                                    inventaire.inventaire.commentairesInventaire,
                                                )}
                                            </td>
                                        </tr>
                                    </tbody>
                                </Table>
                                <GPMtable
                                    columns={inventaireColonnes}
                                    data={inventaire.contenu}
                                    topButtonShow={false}
                                />
                            </>
                        )
                    ) : null}
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        variant="secondary"
                        onClick={handleCloseDetailsModal}
                    >
                        Fermer
                    </Button>
                </Modal.Footer>
            </Modal>

            <Modal
                show={showStartModal}
                onHide={handleCloseStartModal}
                backdrop="static"
                keyboard={false}
                size="lg"
            >
                <Modal.Header>
                    <Modal.Title>Démarrer un nouvel inventaire</Modal.Title>
                    <FalconCloseButton onClick={handleCloseStartModal} />
                </Modal.Header>
                <Modal.Body>
                    <Form onSubmit={handleSubmit(startInventaire)}>
                        <Form.Group className="mb-3">
                            <Form.Label>Date de l'inventaire</Form.Label>
                            <DatePicker
                                selected={valeurs.dateInventaire}
                                onChange={(date) => setValue('dateInventaire', date)}
                                formatWeekDay={(day) => day.slice(0, 3)}
                                className="form-control"
                                placeholderText="Choisir une date"
                                dateFormat="dd/MM/yyyy"
                                fixedHeight
                                locale="fr"
                            />
                            <small className="text-danger">{errors.dateInventaire?.message}</small>
                            <Form.Check
                                id="isLastInventaire"
                                name="isLastInventaire"
                                label="Il s'agira de l'inventaire le plus récent pour ce lot"
                                type="switch"
                                checked={!!valeurs.isLastInventaire}
                                onChange={() => {
                                    setValue('isLastInventaire', !getValues('isLastInventaire'));
                                }}
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Personne responsable de cet inventaire</Form.Label>
                            <Select
                                id="idPersonne"
                                name="idPersonne"
                                size="sm"
                                classNamePrefix="react-select"
                                closeMenuOnSelect={true}
                                isClearable={true}
                                isSearchable={true}
                                isDisabled={isLoading}
                                placeholder="Aucune personne selectionnée"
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

                        <div className="d-grid gap-2 mt-3">
                            <Button
                                variant="success"
                                className="me-2 mb-1"
                                type="submit"
                                disabled={isLoading}
                            >
                                {isLoading ? 'Patientez...' : 'Démarrer'}
                            </Button>
                        </div>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        variant="secondary"
                        onClick={handleCloseStartModal}
                    >
                        Annuler
                    </Button>
                </Modal.Footer>
            </Modal>

            <GPMtable
                columns={colonnes}
                data={inventaires}
                topButtonShow={true}
                topButton={
                    inventaireEnCours ? (
                        <IconButton
                            icon="binoculars"
                            size="sm"
                            variant="warning"
                            className="me-1"
                            onClick={() => {
                                navigate('/inventaireReserveEnCours/' + idReserveInventaireEnCours);
                            }}
                        >
                            Rejoindre l'inventaire en cours
                        </IconButton>
                    ) : HabilitationService.habilitations['reserve_modification'] ? (
                        <IconButton
                            icon="binoculars"
                            size="sm"
                            variant="outline-success"
                            onClick={handleShowStartModal}
                        >
                            Lancer un nouvel inventaire
                        </IconButton>
                    ) : null
                }
            />
        </>
    );
};

export default ConteneurInventairesTable;
