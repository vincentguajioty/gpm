import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Offcanvas, Button, Form } from 'react-bootstrap';
import GPMtable from 'components/gpmTable/gpmTable';
import dayjs from 'helpers/dates';
import IconButton from 'components/common/IconButton';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { commandeAddForm } from 'helpers/yupValidationSchema';

import { Axios } from 'helpers/axios';
import HabilitationService from 'services/habilitationsService';

/**
 * Tableau des commandes avec ouverture de la fiche, et « Nouvelle demande d'achat » (titre ;
 * `commandes/addCommande`), qui ouvre la fiche de la commande créée.
 *
 * @param {object} props
 * @param {Array<object>} props.commandesArrayFiltered Commandes à afficher.
 */
const CommandesTable = ({ commandesArrayFiltered }) => {
    const colonnes = [
        {
            accessorKey: 'dateCreation',
            header: 'Date création',
            cell: ({ getValue }) => {
                const value = getValue();
                return dayjs(value).format('DD/MM/YYYY HH:mm');
            },
        },
        {
            accessorKey: 'nomCommande',
            header: 'Nom de la commande',
            cell: ({ row }) => {
                return (
                    <Link to={'/commandes/' + row.original.idCommande}>
                        {row.original.nomCommande}
                    </Link>
                );
            },
        },
        {
            accessorKey: 'nomFournisseur',
            header: 'Fournisseur',
        },
        {
            accessorKey: 'montantTotal',
            header: 'Montant',
            cell: ({ getValue }) => {
                const value = getValue();
                return value + ' €';
            },
        },
        {
            accessorKey: 'libelleEtat',
            header: 'Etat',
        },
        {
            accessorKey: 'libelleCentreDecout',
            header: 'Centre de couts',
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
                            navigate('/commandes/' + row.original.idCommande);
                        }}
                    />
                );
            },
        },
    ];

    // Add offCanevas
    const [showOffCanevas, setShowOffCanevas] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm({
        resolver: yupResolver(commandeAddForm),
    });
    const handleShowOffCanevas = () => {
        setShowOffCanevas(true);
    };
    const handleCloseOffCanevas = () => {
        setShowOffCanevas(false);
        reset();
    };

    const navigate = useNavigate();
    const ajouterCommande = async (data) => {
        try {
            setIsLoading(true);

            const response = await Axios.post('/commandes/addCommande', {
                nomCommande: data.nomCommande,
            });

            let idTarget = response.data.idCommande;
            navigate('/commandes/' + idTarget);

            handleCloseOffCanevas();
            setIsLoading(false);
        } catch (error) {
            console.log(error);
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
                    <Offcanvas.Title>Nouvelle demande d'achat</Offcanvas.Title>
                </Offcanvas.Header>
                <Offcanvas.Body>
                    <Form onSubmit={handleSubmit(ajouterCommande)}>
                        <Form.Group className="mb-3">
                            <Form.Label>Titre de la future commande</Form.Label>
                            <Form.Control
                                size="sm"
                                type="text"
                                name="nomCommande"
                                id="nomCommande"
                                {...register('nomCommande')}
                            />
                            <small className="text-danger">{errors.nomCommande?.message}</small>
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
                </Offcanvas.Body>
            </Offcanvas>

            <GPMtable
                columns={colonnes}
                data={commandesArrayFiltered}
                topButtonShow={true}
                topButton={
                    HabilitationService.habilitations.commande_ajout ? (
                        <IconButton
                            icon="plus"
                            size="sm"
                            variant="outline-success"
                            onClick={handleShowOffCanevas}
                        >
                            Nouvelle demande d'achat
                        </IconButton>
                    ) : null
                }
            />
        </>
    );
};

export default CommandesTable;
