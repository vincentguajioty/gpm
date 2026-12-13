import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { Dropdown, DropdownButton, Modal, Button, Form } from 'react-bootstrap';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';
import dayjs from 'helpers/dates';
import GPMtable from 'components/gpmTable/gpmTable';
import SoftBadge from 'components/common/SoftBadge';
import IconButton from 'components/common/IconButton';
import Select from 'react-select';

import { Axios } from 'helpers/axios';
import HabilitationService from 'services/habilitationsService';

import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { alerteVHFAffectation } from 'helpers/yupValidationSchema';
import { nl2br } from 'helpers/nl2br';

/**
 * Tableau des alertes des bénévoles sur les équipements de transmission (`vhf/getVHFAlertes`), avec le traitement de
 * chacune : me l'affecter, l'affecter à un tiers, mise en attente, reprise, doublon, clôture.
 *
 * @param {object} props
 * @param {number} [props.idVhfEquipement=0] Seulement les alertes de cet équipement (0 : toutes).
 * @param {Function|null} [props.recharger=null] Recharge aussi la page parente après un changement.
 * @param {boolean} [props.filterForHomePage=false] Seulement les alertes nouvelles ou affectées à l'utilisateur
 *        (accueil).
 * @param {string|null} [props.boxTitle=null] Titre de la carte.
 * @param {boolean} [props.display…=true] Affichage de chaque colonne : déclarant, date, indicatif, message, état,
 *        traitant.
 */
const AlertesBenevolesVhfTable = ({
    idVhfEquipement = 0,
    recharger = null,
    filterForHomePage = false,
    boxTitle = null,
    displayNomDeclarant = true,
    displayDateCreationAlerte = true,
    displayVhfIndicatif = true,
    displayMessageAlerteVHF = true,
    displayLibelleVHFAlertesEtat = true,
    displayIdTraitant = true,
}) => {
    const [readyToDisplay, setReadyToDisplay] = useState(false);
    const [alertes, setAlertes] = useState([]);

    const initTable = useCallback(
        async (estActif = () => true) => {
            try {
                const getData = await Axios.post('/vhf/getVHFAlertes', {
                    idVhfEquipement: idVhfEquipement,
                });
                if (!estActif()) {
                    return;
                }

                if (filterForHomePage == true) {
                    setAlertes(
                        getData.data.filter(
                            (alerte) =>
                                alerte.idVHFAlertesEtat == 1 ||
                                (alerte.idTraitant ==
                                    HabilitationService.habilitations.idPersonne &&
                                    alerte.idVHFAlertesEtat == 2) ||
                                (alerte.idTraitant ==
                                    HabilitationService.habilitations.idPersonne &&
                                    alerte.idVHFAlertesEtat == 3),
                        ),
                    );
                } else {
                    setAlertes(getData.data);
                }

                setReadyToDisplay(true);
            } catch (error) {
                console.log(error);
            }
        },
        [idVhfEquipement, filterForHomePage],
    );
    useChargement(initTable);

    const colonnes = [
        {
            accessorKey: 'nomDeclarant',
            isHidden: !displayNomDeclarant,
            header: 'Demandeur',
        },
        {
            accessorKey: 'dateCreationAlerte',
            isHidden: !displayDateCreationAlerte,
            header: 'Ouverture',
            cell: ({ getValue }) => {
                const value = getValue();
                return dayjs(value).format('DD/MM/YYYY HH:mm');
            },
        },
        {
            accessorKey: 'vhfIndicatif',
            isHidden: !displayVhfIndicatif,
            header: 'Indicatif',
        },
        {
            accessorKey: 'libelleVHFAlertesEtat',
            isHidden: !displayLibelleVHFAlertesEtat,
            header: 'Traitement',
            cell: ({ row }) => {
                return row.original.idVHFAlertesEtat == 2 || row.original.idVHFAlertesEtat == 3 ? (
                    <DropdownButton
                        variant={row.original.couleurVHFAlertesEtat}
                        title={row.original.libelleVHFAlertesEtat}
                        size="sm"
                        disabled={
                            row.original.idTraitant != HabilitationService.habilitations.idPersonne
                        }
                    >
                        <Dropdown.Item
                            onClick={() => {
                                miseEnAttente(row.original.idAlerte);
                            }}
                            active={row.original.idVHFAlertesEtat == 3}
                        >
                            Mise en attente
                        </Dropdown.Item>
                        <Dropdown.Item
                            onClick={() => {
                                repriseTravaux(row.original.idAlerte);
                            }}
                            active={row.original.idVHFAlertesEtat == 2}
                        >
                            Reprise des travaux
                        </Dropdown.Item>
                    </DropdownButton>
                ) : (
                    <SoftBadge bg={row.original.couleurVHFAlertesEtat}>
                        {row.original.libelleVHFAlertesEtat}
                    </SoftBadge>
                );
            },
        },
        {
            accessorKey: 'idTraitant',
            isHidden: !displayIdTraitant,
            header: 'Affectation',
            cell: ({ row }) => {
                return (
                    <>
                        {row.original.idTraitant != null ? (
                            <SoftBadge className="mb-1">
                                {row.original.prenomPersonne} {row.original.nomPersonne}
                            </SoftBadge>
                        ) : row.original.idVHFAlertesEtat == 1 ? (
                            <>
                                <IconButton
                                    size="sm"
                                    className="me-1 mb-1"
                                    icon="user"
                                    variant="outline-primary"
                                    onClick={() => {
                                        autoAffect(row.original.idAlerte);
                                    }}
                                    disabled={
                                        !HabilitationService.habilitations
                                            .alertesBenevolesVHF_affectation
                                    }
                                >
                                    Me l'affecter
                                </IconButton>
                                <br />
                                <IconButton
                                    size="sm"
                                    className="me-1 mb-1"
                                    icon="users"
                                    variant="outline-primary"
                                    disabled={
                                        !HabilitationService.habilitations
                                            .alertesBenevolesVHF_affectationTier
                                    }
                                    onClick={() => {
                                        handleShowAffectModal(row.original.idAlerte);
                                    }}
                                >
                                    Affecter à un tier
                                </IconButton>
                            </>
                        ) : null}

                        <br />

                        {row.original.idVHFAlertesEtat == 1 ? (
                            <IconButton
                                size="sm"
                                className="me-1 mb-1"
                                icon="user-shield"
                                variant="outline-warning"
                                disabled={
                                    !HabilitationService.habilitations
                                        .alertesBenevolesVHF_affectationTier &&
                                    !HabilitationService.habilitations
                                        .alertesBenevolesVHF_affectation
                                }
                                onClick={() => {
                                    doublonAlerte(row.original.idAlerte);
                                }}
                            >
                                Signaler comme doublon
                            </IconButton>
                        ) : row.original.idVHFAlertesEtat == 2 ||
                          row.original.idVHFAlertesEtat == 3 ? (
                            <IconButton
                                size="sm"
                                className="me-1 mb-1"
                                icon="check"
                                variant="outline-success"
                                disabled={
                                    row.original.idTraitant !=
                                    HabilitationService.habilitations.idPersonne
                                }
                                onClick={() => {
                                    cloreAlerte(row.original.idAlerte);
                                }}
                            >
                                Clore
                            </IconButton>
                        ) : null}
                    </>
                );
            },
        },
        {
            accessorKey: 'messageAlerteVHF',
            isHidden: !displayMessageAlerteVHF,
            header: 'Message',
            cell: ({ getValue }) => {
                const value = getValue();
                return nl2br(value);
            },
        },
    ];

    //auto-affecation
    const autoAffect = async (idAlerte) => {
        try {
            await Axios.post('/vhf/autoAffect', {
                idAlerte: idAlerte,
            });
            initTable();
        } catch (error) {
            console.log(error);
        }
    };
    const affectTier = async (data) => {
        try {
            await Axios.post('/vhf/affectationTier', {
                idTraitant: data.idTraitant,
                idAlerte: affectModalIdAlerte,
            });
            initTable();
            handleCloseAffectModal();
        } catch (error) {
            console.log(error);
        }
    };
    //Changments de statut
    const cloreAlerte = async (idAlerte) => {
        try {
            await Axios.post('/vhf/udpateStatut', {
                idAlerte: idAlerte,
                idVHFAlertesEtat: 4,
            });
            initTable();
            if (recharger != null) {
                recharger();
            }
        } catch (error) {
            console.log(error);
        }
    };
    const miseEnAttente = async (idAlerte) => {
        try {
            await Axios.post('/vhf/udpateStatut', {
                idAlerte: idAlerte,
                idVHFAlertesEtat: 3,
            });
            initTable();
        } catch (error) {
            console.log(error);
        }
    };
    const repriseTravaux = async (idAlerte) => {
        try {
            await Axios.post('/vhf/udpateStatut', {
                idAlerte: idAlerte,
                idVHFAlertesEtat: 2,
            });
            initTable();
        } catch (error) {
            console.log(error);
        }
    };
    const doublonAlerte = async (idAlerte) => {
        try {
            await Axios.post('/vhf/udpateStatut', {
                idAlerte: idAlerte,
                idVHFAlertesEtat: 5,
            });
            initTable();
            if (recharger != null) {
                recharger();
            }
        } catch (error) {
            console.log(error);
        }
    };

    /* DELETE */
    const [showAffectModal, setShowAffectModal] = useState(false);
    const [affectModalIdAlerte, setAffectModalIdAlerte] = useState();
    const [isLoading, setIsLoading] = useState(false);
    const {
        handleSubmit,
        formState: { errors },
        setValue,
        control,
    } = useForm({
        resolver: yupResolver(alerteVHFAffectation),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeurs = useWatch({ control });
    const handleCloseAffectModal = () => {
        setAffectModalIdAlerte();
        setShowAffectModal(false);
        setIsLoading(false);
    };
    const [personnes, setPersonnes] = useState([]);
    const handleShowAffectModal = async (id) => {
        try {
            let getData = await Axios.get('/select/getActivePersonnesAccesAlertesVHF');
            setPersonnes(getData.data);

            setAffectModalIdAlerte(id);
            setShowAffectModal(true);
        } catch (error) {
            console.log(error);
        }
    };

    return (
        <>
            <Modal
                show={showAffectModal}
                onHide={handleCloseAffectModal}
                backdrop="static"
                keyboard={false}
            >
                <Form onSubmit={handleSubmit(affectTier)}>
                    <Modal.Header closeButton>
                        <Modal.Title>Affecter l'alerte</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <Form.Group className="mb-3">
                            <Form.Label>Affecter le traitement de l'alerte à:</Form.Label>
                            <Select
                                id="idTraitant"
                                name="idTraitant"
                                size="sm"
                                classNamePrefix="react-select"
                                closeMenuOnSelect={true}
                                isClearable={true}
                                isSearchable={true}
                                isDisabled={isLoading}
                                placeholder="Aucune personne selectionnée"
                                options={personnes}
                                value={personnes.find((c) => c.value === valeurs.idTraitant)}
                                onChange={(val) =>
                                    val != null
                                        ? setValue('idTraitant', val.value)
                                        : setValue('idTraitant', null)
                                }
                            />
                            <small className="text-danger">{errors.idTraitant?.message}</small>
                        </Form.Group>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button
                            variant="secondary"
                            onClick={handleCloseAffectModal}
                        >
                            Annuler
                        </Button>
                        <Button
                            variant="primary"
                            type="submit"
                            disabled={isLoading}
                        >
                            {isLoading ? 'Patientez...' : 'Affecter'}
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>

            {readyToDisplay ? (
                <GPMtable
                    columns={colonnes}
                    data={alertes}
                    topButtonShow={true}
                    topButton={<h5>{boxTitle}</h5>}
                />
            ) : (
                <LoaderInfiniteLoop />
            )}
        </>
    );
};

export default AlertesBenevolesVhfTable;
