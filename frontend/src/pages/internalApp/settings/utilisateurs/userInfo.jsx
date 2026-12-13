import { useCallback, useState } from 'react';
import FalconComponentCard from 'components/common/FalconComponentCard';
import { Form, Button, Row, Col } from 'react-bootstrap';
import Select from 'react-select';

import { Axios } from 'helpers/axios';
import useChargement from 'hooks/useChargement';

import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { userInfoForm } from 'helpers/yupValidationSchema';

// Notifications et indicateurs proposés, selon les droits de l'utilisateur
const notificationsDisponibles = [
    {
        config: 'notif_lots_manquants',
        label: 'Matériels manquants (lots)',
        profilNeeded: 'lots_lecture',
    },
    {
        config: 'notif_lots_peremptions',
        label: 'Matériels périmés (lots)',
        profilNeeded: 'lots_lecture',
    },
    {
        config: 'notif_lots_inventaires',
        label: 'Inventaires (lots)',
        profilNeeded: 'lots_lecture',
    },
    {
        config: 'notif_lots_conformites',
        label: 'Lots non conformes',
        profilNeeded: 'lots_lecture',
    },
    {
        config: 'notif_reserves_manquants',
        label: 'Matériels manquants (réserve)',
        profilNeeded: 'reserve_lecture',
    },
    {
        config: 'notif_reserves_peremptions',
        label: 'Matériels périmés (réserve)',
        profilNeeded: 'reserve_lecture',
    },
    {
        config: 'notif_reserves_inventaires',
        label: 'Inventaires (réserve)',
        profilNeeded: 'reserve_lecture',
    },
    {
        config: 'notif_vehicules_desinfections',
        label: 'Désinfections véhicules',
        profilNeeded: 'desinfections_lecture',
    },
    {
        config: 'notif_vehicules_health',
        label: 'Maintenance régulière des véhicules',
        profilNeeded: 'vehiculeHealth_lecture',
    },
    { config: 'notif_tenues_stock', label: 'Stock des tenues', profilNeeded: 'tenues_lecture' },
    {
        config: 'notif_tenues_retours',
        label: 'Non retour de tenues',
        profilNeeded: 'tenues_lecture',
    },
    {
        config: 'notif_benevoles_lots',
        label: 'Alertes de bénévoles sur les lots',
        profilNeeded: 'alertesBenevolesLots_lecture',
    },
    {
        config: 'notif_benevoles_vehicules',
        label: 'Alertes de bénévoles sur les véhicules',
        profilNeeded: 'alertesBenevolesVehicules_lecture',
    },
    {
        config: 'notif_benevoles_vhf',
        label: 'Alertes de bénévoles sur les transmissions',
        profilNeeded: 'alertesBenevolesVHF_lecture',
    },
    {
        config: 'notif_benevoles_tenues',
        label: 'Interractions bénévoles sur leur tenue',
        profilNeeded: 'tenues_lecture',
    },
    {
        config: 'notif_consommations_lots',
        label: 'Rapports de consommations',
        profilNeeded: 'lots_lecture',
    },
];

const indicateursDisponibles = [
    {
        config: 'conf_indicateur1Accueil',
        label: 'Matériels périmés (lots)',
        profilNeeded: 'lots_lecture',
    },
    {
        config: 'conf_indicateur2Accueil',
        label: 'Matériels manquants (lots)',
        profilNeeded: 'lots_lecture',
    },
    {
        config: 'conf_indicateur3Accueil',
        label: "Lots en attente d'inventaire",
        profilNeeded: 'lots_lecture',
    },
    {
        config: 'conf_indicateur4Accueil',
        label: 'Lots non conformes',
        profilNeeded: 'lots_lecture',
    },
    {
        config: 'conf_indicateur5Accueil',
        label: 'Matériels périmés (réserve)',
        profilNeeded: 'reserve_lecture',
    },
    {
        config: 'conf_indicateur6Accueil',
        label: 'Matériels manquants (réserve)',
        profilNeeded: 'reserve_lecture',
    },
    {
        config: 'conf_indicateur9Accueil',
        label: 'Stock des tenues',
        profilNeeded: 'tenues_lecture',
    },
    {
        config: 'conf_indicateur10Accueil',
        label: 'Non retour de tenues',
        profilNeeded: 'tenues_lecture',
    },
    {
        config: 'conf_indicateur11Accueil',
        label: 'Désinfections des véhicules',
        profilNeeded: 'desinfections_lecture',
    },
    {
        config: 'conf_indicateur12Accueil',
        label: 'Maintenance régulière des véhicules',
        profilNeeded: 'vehiculeHealth_lecture',
    },
];

/**
 * Carte « Modifier mes informations » : nom, prénom, téléphone, fonction, adresse mail, indicateurs de la page
 * d'accueil, notifications par mail et abonnement aux notifications journalières
 * (`settingsUtilisateurs/updateMonCompte`).
 *
 * @param {object} props
 * @param {number|string} props.idPersonne Utilisateur.
 */
const UserInfo = ({ idPersonne }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [readyToDisplay, setReadyToDisplay] = useState(false);
    const [personne, setPersonne] = useState([]);
    const [conditionsNotif, setConditionsNotif] = useState([]);

    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        control,
        getValues,
    } = useForm({
        resolver: yupResolver(userInfoForm),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeurs = useWatch({ control: control });

    const initValue = useCallback(
        async (estActif = () => true) => {
            try {
                const getNotificationsConditions = await Axios.get(
                    '/select/getNotificationsConditions',
                );
                if (!estActif()) return;
                setConditionsNotif(getNotificationsConditions.data);

                const response = await Axios.post('/settingsUtilisateurs/getOneUser', {
                    idPersonne: idPersonne,
                });
                if (!estActif()) return;
                setPersonne(response.data[0]);

                setValue('nomPersonne', response.data[0].nomPersonne);
                setValue('prenomPersonne', response.data[0].prenomPersonne);
                setValue('mailPersonne', response.data[0].mailPersonne);
                setValue('telPersonne', response.data[0].telPersonne);
                setValue('fonction', response.data[0].fonction);
                setValue(
                    'abonnementsNotificationsJournalieres',
                    response.data[0].abonnementsNotificationsJournalieres,
                );

                for (const notif of notificationsDisponibles) {
                    setValue(notif.config, response.data[0][notif.config]);
                }

                for (const indicateur of indicateursDisponibles) {
                    setValue(indicateur.config, response.data[0][indicateur.config]);
                }

                if (response.data[0].mailPersonne == null || response.data[0].mailPersonne == '') {
                    setValue('desincriptionMail', true);
                }

                setReadyToDisplay(true);
            } catch (error) {
                console.log(error);
            }
        },
        [idPersonne, setValue],
    );
    const { recharger } = useChargement(initValue);

    const save = async (data) => {
        setIsLoading(true);
        try {
            await Axios.post('settingsUtilisateurs/updateMonCompte', {
                idPersonne: idPersonne,
                data: data,
            });

            recharger();

            setIsLoading(false);
        } catch (e) {
            console.log(e);
        }
    };

    return (
        <>
            <FalconComponentCard>
                <FalconComponentCard.Header title="Modifier mes informations"></FalconComponentCard.Header>
                <FalconComponentCard.Body>
                    {readyToDisplay ? (
                        <Form
                            onSubmit={handleSubmit(save)}
                            autoComplete="off"
                        >
                            <Form.Group className="mb-3">
                                <Form.Label>Nom</Form.Label>
                                <Form.Control
                                    type="text"
                                    name="nomPersonne"
                                    id="nomPersonne"
                                    {...register('nomPersonne')}
                                />
                                <small className="text-danger">{errors.nomPersonne?.message}</small>
                            </Form.Group>
                            <Form.Group className="mb-3">
                                <Form.Label>Prénom</Form.Label>
                                <Form.Control
                                    type="text"
                                    name="prenomPersonne"
                                    id="prenomPersonne"
                                    {...register('prenomPersonne')}
                                />
                                <small className="text-danger">
                                    {errors.prenomPersonne?.message}
                                </small>
                            </Form.Group>
                            <Form.Group className="mb-3">
                                <Form.Label>Téléphone</Form.Label>
                                <Form.Control
                                    type="text"
                                    name="telPersonne"
                                    id="telPersonne"
                                    {...register('telPersonne')}
                                />
                                <small className="text-danger">{errors.telPersonne?.message}</small>
                            </Form.Group>
                            <Form.Group className="mb-3">
                                <Form.Label>Fonction</Form.Label>
                                <Form.Control
                                    type="text"
                                    name="fonction"
                                    id="fonction"
                                    {...register('fonction')}
                                />
                                <small className="text-danger">{errors.fonction?.message}</small>
                            </Form.Group>

                            <Row>
                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label>Indicateurs sur la page d'accueil</Form.Label>
                                        {indicateursDisponibles.map((indicateur) => {
                                            return (
                                                <Form.Check
                                                    key={indicateur.config}
                                                    type="switch"
                                                    id={indicateur.config}
                                                    name={indicateur.config}
                                                    label={indicateur.label}
                                                    checked={!!valeurs[indicateur.config]}
                                                    disabled={!personne[indicateur.profilNeeded]}
                                                    onChange={() => {
                                                        setValue(
                                                            indicateur.config,
                                                            !getValues(indicateur.config),
                                                        );
                                                    }}
                                                />
                                            );
                                        })}
                                    </Form.Group>
                                </Col>

                                <Col md={6}>
                                    <Form.Group className="mb-3">
                                        <Form.Label>Adresse email</Form.Label>
                                        <Form.Check
                                            type="switch"
                                            id="desincriptionMail"
                                            name="desincriptionMail"
                                            label="Je ne souhaite pas recevoir de notifications par email"
                                            checked={!!valeurs.desincriptionMail}
                                            onChange={() => {
                                                setValue(
                                                    'desincriptionMail',
                                                    !getValues('desincriptionMail'),
                                                );
                                                setValue('mailPersonne', null);
                                            }}
                                        />
                                        {!valeurs.desincriptionMail ? (
                                            <>
                                                <Form.Control
                                                    type="email"
                                                    name="mailPersonne"
                                                    id="mailPersonne"
                                                    {...register('mailPersonne')}
                                                    disabled={valeurs.desincriptionMail}
                                                />
                                                <small className="text-danger">
                                                    {errors.mailPersonne?.message}
                                                </small>

                                                <Form.Label className="mt-3">
                                                    Abonnement aux notifications journalières:
                                                </Form.Label>
                                                <Select
                                                    id="abonnementsNotificationsJournalieres"
                                                    name="abonnementsNotificationsJournalieres"
                                                    size="sm"
                                                    className="mb-2"
                                                    closeMenuOnSelect={false}
                                                    placeholder="Aucune condition selectionnée"
                                                    options={conditionsNotif}
                                                    isClearable={true}
                                                    isSearchable={true}
                                                    isMulti
                                                    classNamePrefix="react-select"
                                                    value={
                                                        valeurs.abonnementsNotificationsJournalieres
                                                    }
                                                    onChange={(selected) =>
                                                        setValue(
                                                            'abonnementsNotificationsJournalieres',
                                                            selected,
                                                        )
                                                    }
                                                    isDisabled={isLoading}
                                                />
                                                <small className="text-danger">
                                                    {
                                                        errors.abonnementsNotificationsJournalieres
                                                            ?.message
                                                    }
                                                </small>

                                                {notificationsDisponibles.map((notif) => {
                                                    return (
                                                        <Form.Check
                                                            key={notif.config}
                                                            type="switch"
                                                            id={notif.config}
                                                            name={notif.config}
                                                            label={notif.label}
                                                            checked={!!valeurs[notif.config]}
                                                            disabled={!personne[notif.profilNeeded]}
                                                            onChange={() => {
                                                                setValue(
                                                                    notif.config,
                                                                    !getValues(notif.config),
                                                                );
                                                            }}
                                                        />
                                                    );
                                                })}
                                            </>
                                        ) : null}
                                    </Form.Group>
                                </Col>
                            </Row>

                            <Button
                                variant="primary"
                                className="me-2 mb-1"
                                type="submit"
                                disabled={isLoading}
                            >
                                {isLoading ? 'Patientez...' : 'Enregistrer'}
                            </Button>
                        </Form>
                    ) : (
                        'Chargement en cours'
                    )}
                </FalconComponentCard.Body>
            </FalconComponentCard>
        </>
    );
};

export default UserInfo;
