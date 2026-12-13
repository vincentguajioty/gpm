import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { Link, useNavigate } from 'react-router';
import { Offcanvas, Button, Form, Alert } from 'react-bootstrap';
import FalconComponentCard from 'components/common/FalconComponentCard';
import ActionButton from 'components/common/ActionButton';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';
import PageHeader from 'components/common/PageHeader';
import SoftBadge from 'components/common/SoftBadge';
import IconButton from 'components/common/IconButton';
import GPMtable from 'components/gpmTable/gpmTable';

import HabilitationService from 'services/habilitationsService';

import { Axios } from 'helpers/axios';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { userAddForm } from 'helpers/yupValidationSchema';

import UtilisateursFilter from './utilisateursFilter';

/**
 * Page `/teamUtilisateurs` : utilisateurs de l'application (filtrés par {@link UtilisateursFilter}), ouverture de
 * la fiche, et création d'un compte (identifiant ; `annuaire_ajout`) : le mot de passe provisoire est affiché une seule
 * fois, à communiquer, et devra être changé à la première connexion.
 */
const Utilisateurs = () => {
    const [readyToDisplay, setReadyToDisplay] = useState(false);
    const [personnes, setPersonnes] = useState([]);
    const [personnesFiltered, setPersonnesFiltered] = useState([]);

    const navigate = useNavigate();

    const initPage = useCallback(async (estActif = () => true) => {
        try {
            const getData = await Axios.get('/settingsUtilisateurs/getAllUsers');
            if (!estActif()) {
                return;
            }
            setPersonnes(getData.data);
            setPersonnesFiltered(getData.data);

            setReadyToDisplay(true);
        } catch (error) {
            console.log(error);
        }
    }, []);

    useChargement(initPage);

    const colonnes = [
        {
            accessorKey: 'identifiant',
            header: 'Identifiant de connexion',
            cell: ({ row }) => {
                return (
                    <Link to={'/teamUtilisateurs/' + row.original.idPersonne}>
                        {row.original.identifiant}
                    </Link>
                );
            },
        },
        {
            accessorKey: 'nomPersonne',
            header: 'Nom',
        },
        {
            accessorKey: 'prenomPersonne',
            header: 'Prénom',
        },
        {
            accessorKey: 'mailPersonne',
            header: 'Mail',
        },
        {
            accessorKey: 'fonction',
            header: 'Fonction',
        },
        {
            accessorKey: 'profils',
            header: 'Profils',
            cell: ({ getValue }) => {
                const value = getValue();
                return (
                    <>
                        {value.map((profil) => {
                            return (
                                <SoftBadge
                                    key={profil.idProfil}
                                    bg="info"
                                    className="me-1"
                                >
                                    {profil.libelleProfil}
                                </SoftBadge>
                            );
                        })}
                    </>
                );
            },
        },
        {
            accessorKey: 'actions',
            header: 'Actions',
            cell: ({ row }) => {
                return (
                    <IconButton
                        icon="eye"
                        size="sm"
                        variant="outline-primary"
                        className="me-1"
                        onClick={() => {
                            navigate('/teamUtilisateurs/' + row.original.idPersonne);
                        }}
                    />
                );
            },
        },
    ];

    //formulaire d'ajout
    const [showOffCanevas, setShowOffCanevas] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm({
        resolver: yupResolver(userAddForm),
    });
    // Compte créé : mot de passe provisoire affiché une seule fois à l'administrateur (avant : mot de passe = identifiant)
    const [compteCree, setCompteCree] = useState();
    const handleCloseOffCanevas = () => {
        setShowOffCanevas(false);
        setCompteCree();
        reset();
        setIsLoading(false);
    };
    const handleShowOffCanevas = () => {
        setShowOffCanevas(true);
    };
    const ajouterEntree = async (data) => {
        try {
            setIsLoading(true);

            const response = await Axios.post('/settingsUtilisateurs/addUser', {
                identifiant: data.identifiant,
            });

            setCompteCree({
                idPersonne: response.data.idPersonne,
                identifiant: data.identifiant,
                motDePasseProvisoire: response.data.motDePasseProvisoire,
            });
            setIsLoading(false);
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <>
            <PageHeader
                preTitle="Attention - Zone de paramétrage"
                title="Utilisateurs de l'application"
                className="mb-3"
            />

            <Offcanvas
                show={showOffCanevas}
                onHide={handleCloseOffCanevas}
                placement="end"
            >
                <Offcanvas.Header closeButton>
                    <Offcanvas.Title>Nouvelle Personne</Offcanvas.Title>
                </Offcanvas.Header>
                <Offcanvas.Body>
                    {compteCree ? (
                        <Alert variant="success">
                            <p>
                                Compte <b>{compteCree.identifiant}</b> créé. Mot de passe
                                provisoire, affiché une seule fois, à lui communiquer :
                            </p>
                            <p className="text-center fs-1 font-monospace user-select-all">
                                {compteCree.motDePasseProvisoire}
                            </p>
                            <p>Il devra choisir son mot de passe à sa première connexion.</p>
                            <Button
                                variant="primary"
                                size="sm"
                                onClick={() =>
                                    navigate('/teamUtilisateurs/' + compteCree.idPersonne)
                                }
                            >
                                Ouvrir la fiche
                            </Button>
                        </Alert>
                    ) : (
                        <Form onSubmit={handleSubmit(ajouterEntree)}>
                            <Form.Group className="mb-3">
                                <Form.Label>Identifiant de connexion</Form.Label>
                                <Form.Control
                                    size="sm"
                                    type="text"
                                    name="identifiant"
                                    id="identifiant"
                                    {...register('identifiant')}
                                />
                                <small className="text-danger">{errors.identifiant?.message}</small>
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
                    )}
                </Offcanvas.Body>
            </Offcanvas>

            <FalconComponentCard
                noGuttersBottom
                className="mb-3"
            >
                <FalconComponentCard.Body
                    scope={{ ActionButton }}
                    noLight
                >
                    {readyToDisplay ? (
                        <>
                            <UtilisateursFilter
                                personnes={personnes}
                                setPersonnesFiltered={setPersonnesFiltered}
                            />

                            <GPMtable
                                columns={colonnes}
                                data={personnesFiltered}
                                topButtonShow={true}
                                topButton={
                                    HabilitationService.habilitations['annuaire_ajout'] ? (
                                        <IconButton
                                            icon="plus"
                                            size="sm"
                                            variant="outline-success"
                                            onClick={handleShowOffCanevas}
                                        >
                                            Nouvel utilisateur
                                        </IconButton>
                                    ) : null
                                }
                            />
                        </>
                    ) : (
                        <LoaderInfiniteLoop />
                    )}
                </FalconComponentCard.Body>
            </FalconComponentCard>
        </>
    );
};

export default Utilisateurs;
