import { useState, Fragment } from 'react';
import { Link, useNavigate } from 'react-router';
import { Offcanvas, Button, Form } from 'react-bootstrap';
import GPMtable from 'components/gpmTable/gpmTable';
import dayjs from 'helpers/dates';
import IconButton from 'components/common/IconButton';
import SoftBadge from 'components/common/SoftBadge';

import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { centresCoutsAddForm } from 'helpers/yupValidationSchema';

import { Axios } from 'helpers/axios';
import HabilitationService from 'services/habilitationsService';

import DatePicker from 'react-datepicker';
import { registerLocale, setDefaultLocale } from 'react-datepicker';
import fr from 'date-fns/locale/fr';
registerLocale('fr', fr);
setDefaultLocale('fr');

/**
 * Tableau des centres de coûts (libellé, état, dates, gestionnaires, solde, commandes à intégrer) avec ouverture de la
 * fiche, et création d'un centre (titre, dates d'ouverture et de fermeture ; `centresCouts/addCentre`), qui ouvre sa
 * fiche.
 *
 * @param {object} props
 * @param {Array<object>} props.centresArrayFiltered Centres à afficher.
 */
const CentresDeCoutsTable = ({ centresArrayFiltered }) => {
    const colonnes = [
        {
            accessorKey: 'libelleCentreDecout',
            header: 'Libellé',
            cell: ({ row, getValue }) => {
                const value = getValue();
                return <Link to={'/couts/' + row.original.idCentreDeCout}>{value}</Link>;
            },
        },
        {
            accessorKey: 'statutOuverture',
            header: 'Etat',
            cell: ({ getValue }) => {
                const value = getValue();
                switch (value) {
                    case '1 - Ouvert':
                        return <SoftBadge bg="success">{value}</SoftBadge>;

                    case '2 - Futur':
                        return <SoftBadge bg="info">{value}</SoftBadge>;

                    case '3 - Clos':
                        return <SoftBadge bg="secondary">{value}</SoftBadge>;

                    default:
                        return <SoftBadge bg="danger">ERREUR</SoftBadge>;
                }
            },
        },
        {
            accessorKey: 'dateOuverture',
            header: 'Dates',
            cell: ({ row }) => {
                return (
                    <>
                        {row.original.dateOuverture && row.original.dateOuverture != null ? (
                            <SoftBadge className="me-1 mb-1">
                                Ouverture le:{' '}
                                {dayjs(row.original.dateOuverture).format('DD/MM/YYYY')}
                            </SoftBadge>
                        ) : null}
                        <br />
                        {row.original.dateFermeture && row.original.dateFermeture != null ? (
                            <SoftBadge className="me-1 mb-1">
                                Fermeture le:{' '}
                                {dayjs(row.original.dateFermeture).format('DD/MM/YYYY')}
                            </SoftBadge>
                        ) : null}
                    </>
                );
            },
        },
        {
            accessorKey: 'gestionnaires',
            header: 'Gestionnaires',
            cell: ({ getValue }) => {
                const value = getValue();
                return value.map((personne) => {
                    return (
                        <Fragment key={personne.idPersonne}>
                            <SoftBadge
                                className="me-1 mb-1"
                                bg={personne.actif ? 'success' : 'secondary'}
                            >
                                {personne.identifiant}
                            </SoftBadge>
                            <br />
                        </Fragment>
                    );
                });
            },
        },
        {
            accessorKey: 'soldeActuel',
            header: 'Solde actuel',
            cell: ({ getValue }) => {
                const value = getValue();
                if (value > 0) {
                    return <SoftBadge bg="success">{value} €</SoftBadge>;
                } else if (value == 0) {
                    return <SoftBadge bg="warning">{value} €</SoftBadge>;
                } else {
                    return <SoftBadge bg="danger">{value} €</SoftBadge>;
                }
            },
        },
        {
            accessorKey: 'commandesAintegrer',
            header: 'Commandes à intégrer',
            cell: ({ getValue }) => {
                const value = getValue();
                if (value > 0) {
                    return <SoftBadge bg="warning">{value}</SoftBadge>;
                } else {
                    return <SoftBadge bg="success">{value}</SoftBadge>;
                }
            },
        },
        {
            accessorKey: 'actions',
            header: 'Actions',
        },
    ];

    //Add offCanevas
    const [showOffCanevas, setShowOffCanevas] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        reset,
        control,
    } = useForm({
        resolver: yupResolver(centresCoutsAddForm),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeurs = useWatch({ control });
    const handleShowOffCanevas = () => {
        setShowOffCanevas(true);
    };
    const handleCloseOffCanevas = () => {
        setShowOffCanevas(false);
        reset();
    };

    const navigate = useNavigate();
    const ajouterCentre = async (data) => {
        try {
            setIsLoading(true);

            const response = await Axios.post('/centresCouts/addCentre', {
                libelleCentreDecout: data.libelleCentreDecout,
                commentairesCentreCout: data.commentairesCentreCout,
                dateOuverture: data.dateOuverture,
                dateFermeture: data.dateFermeture,
            });

            let idTarget = response.data.idCentreDeCout;
            navigate('/couts/' + idTarget);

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
                    <Offcanvas.Title>Nouveau centre de cout</Offcanvas.Title>
                </Offcanvas.Header>
                <Offcanvas.Body>
                    <Form onSubmit={handleSubmit(ajouterCentre)}>
                        <Form.Group className="mb-3">
                            <Form.Label>Titre du centre</Form.Label>
                            <Form.Control
                                size="sm"
                                type="text"
                                name="libelleCentreDecout"
                                id="libelleCentreDecout"
                                {...register('libelleCentreDecout')}
                            />
                            <small className="text-danger">
                                {errors.libelleCentreDecout?.message}
                            </small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Ouverture du centre</Form.Label>
                            <DatePicker
                                selected={valeurs.dateOuverture}
                                onChange={(date) => setValue('dateOuverture', date)}
                                formatWeekDay={(day) => day.slice(0, 3)}
                                className="form-control"
                                placeholderText="Choisir une date"
                                dateFormat="dd/MM/yyyy"
                                fixedHeight
                                locale="fr"
                            />
                            <small className="text-danger">{errors.dateOuverture?.message}</small>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Fermeture du centre</Form.Label>
                            <DatePicker
                                selected={valeurs.dateFermeture}
                                onChange={(date) => setValue('dateFermeture', date)}
                                formatWeekDay={(day) => day.slice(0, 3)}
                                className="form-control"
                                placeholderText="Choisir une date"
                                dateFormat="dd/MM/yyyy"
                                fixedHeight
                                locale="fr"
                            />
                            <small className="text-danger">{errors.dateFermeture?.message}</small>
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
                data={centresArrayFiltered}
                topButtonShow={true}
                topButton={
                    HabilitationService.habilitations.cout_ajout ? (
                        <IconButton
                            icon="plus"
                            size="sm"
                            variant="outline-success"
                            onClick={handleShowOffCanevas}
                        >
                            Nouveau Centre
                        </IconButton>
                    ) : null
                }
            />
        </>
    );
};

export default CentresDeCoutsTable;
