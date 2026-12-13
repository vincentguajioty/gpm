import { useState, Fragment } from 'react';
import { Button, Form, Row, Col } from 'react-bootstrap';
import IconButton from 'components/common/IconButton';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Select from 'react-select';

import { Axios } from 'helpers/axios';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { commandeStep4ValidationCheck } from 'helpers/yupValidationSchema';

/**
 * Validation, côté demandeur : critères à respecter, puis « Demander la validation »
 * (`commandes/demandeValidation`).
 *
 * @param {object} props
 * @param {number|string} props.idCommande Commande.
 * @param {object} props.commande Commande chargée (`detailsCommande`, `materiels`, `documents`, `timeLine`…).
 * @param {boolean} props.forceReadOnly Lecture seule (étape dépassée, ou utilisateur sans rôle à cette étape).
 * @param {Function} props.recharger Recharge la page après un enregistrement.
 */
const Preparation = ({ idCommande, commande, forceReadOnly, recharger }) => {
    let ok =
        commande.verificationContraintes.possiblesMovesTo.filter((move) => move.idEtat == 2)[0]
            .passagePossible && !forceReadOnly;

    const demandeValidation = async () => {
        try {
            await Axios.post('/commandes/demandeValidation', {
                idCommande: idCommande,
            });
            recharger();
        } catch (error) {
            console.log(error);
        }
    };

    return (
        <>
            <center className="mt-2">
                <p>
                    <small>
                        <u>Critères à respecter pour soumettre à validation:</u>
                        <br />
                        {commande.verificationContraintes.contraintes.map((ctr) => {
                            return (
                                <Fragment key={ctr.idContrainte}>
                                    <FontAwesomeIcon
                                        icon={ctr.contrainteRespectee == true ? 'check' : 'ban'}
                                        color={ctr.contrainteRespectee == true ? 'green' : 'red'}
                                        className="me-2"
                                    />
                                    {ctr.libelleContrainte}
                                    <br />
                                </Fragment>
                            );
                        })}
                    </small>
                </p>

                <IconButton
                    disabled={!ok}
                    icon="forward"
                    variant={ok ? 'success' : 'outline-success'}
                    onClick={demandeValidation}
                >
                    Demander la validation
                </IconButton>
            </center>

            {commande.detailsCommande.remarquesValidation &&
            commande.detailsCommande.remarquesValidation != null &&
            commande.detailsCommande.remarquesValidation != '' ? (
                <Form.Group className="mt-3 mb-3">
                    <Form.Label>Remarques sur la validation:</Form.Label>
                    <Form.Control
                        size="sm"
                        as="textarea"
                        rows={5}
                        name="remarquesValidation"
                        id="remarquesValidation"
                        value={commande.detailsCommande.remarquesValidation}
                        disabled={true}
                    />
                </Form.Group>
            ) : null}
        </>
    );
};

/**
 * Validation, côté valideur (commande en attente de validation) : remarques (`commandes/updateRemarquesValidation`),
 * puis « Accepter » (`commandes/approuverCommande`) ou « Rejeter » (`commandes/rejeterCommande`), chacun avec ses
 * critères à respecter.
 *
 * @param {object} props
 * @param {number|string} props.idCommande Commande.
 * @param {object} props.commande Commande chargée (`detailsCommande`, `materiels`, `documents`, `timeLine`…).
 * @param {boolean} props.forceReadOnly Lecture seule (étape dépassée, ou utilisateur sans rôle à cette étape).
 * @param {Function} props.recharger Recharge la page après un enregistrement.
 */
const Arbitrage = ({ idCommande, commande, forceReadOnly, recharger }) => {
    let okToAccept =
        commande.verificationContraintes.possiblesMovesTo.filter((move) => move.idEtat == 3)[0]
            ?.passagePossible && !forceReadOnly;
    let okToReject =
        commande.verificationContraintes.possiblesMovesTo.filter((move) => move.idEtat == 1)[0]
            ?.passagePossible && !forceReadOnly;

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(commandeStep4ValidationCheck),
        // Valeurs de la commande, lues une seule fois à l'ouverture (avant : setValue dans un effet au montage)
        defaultValues: {
            remarquesValidation: commande.detailsCommande.remarquesValidation,
        },
    });

    const [isLoading, setIsLoading] = useState(false);
    const saveForm = async (data) => {
        try {
            setIsLoading(true);

            await Axios.post('/commandes/updateRemarquesValidation', {
                idCommande: idCommande,
                remarquesValidation: data.remarquesValidation,
            });

            recharger();
            setIsLoading(false);
        } catch (error) {
            console.log(error);
        }
    };

    const rejeter = async () => {
        try {
            await Axios.post('/commandes/rejeterCommande', {
                idCommande: idCommande,
            });
            recharger();
        } catch (error) {
            console.log(error);
        }
    };

    const accepter = async () => {
        try {
            await Axios.post('/commandes/approuverCommande', {
                idCommande: idCommande,
            });
            recharger();
        } catch (error) {
            console.log(error);
        }
    };

    return (
        <>
            <Row className="mt-2">
                <Col md={12}>
                    <Form.Group className="mb-3">
                        <Form.Label>Valideurs potentiels</Form.Label>
                        <Select
                            id="idValideur"
                            name="idValideur"
                            size="sm"
                            classNamePrefix="react-select"
                            isDisabled={true}
                            placeholder="Aucun valideur"
                            value={commande.valideurs}
                            isMulti
                        />
                        <small className="text-danger">{errors.nomCommande?.message}</small>
                    </Form.Group>
                </Col>

                <Col
                    md={12}
                    className="mb-3"
                >
                    <Form onSubmit={handleSubmit(saveForm)}>
                        <Form.Group className="mb-3">
                            <Form.Label>Remarques sur la validation</Form.Label>
                            <Form.Control
                                size="sm"
                                as="textarea"
                                rows={5}
                                name="remarquesValidation"
                                id="remarquesValidation"
                                {...register('remarquesValidation')}
                                disabled={forceReadOnly}
                            />
                            <small className="text-danger">
                                {errors.remarquesValidation?.message}
                            </small>
                        </Form.Group>
                        {commande.detailsCommande.idEtat == 2 ? (
                            <div className="d-grid gap-2 mt-3">
                                <Button
                                    variant="primary"
                                    className="me-2 mb-1"
                                    type="submit"
                                    disabled={isLoading || forceReadOnly}
                                >
                                    {isLoading ? 'Patientez...' : 'Enregistrer les remarques'}
                                </Button>
                            </div>
                        ) : null}
                    </Form>
                </Col>

                {commande.detailsCommande.idEtat == 2 ? (
                    <>
                        <hr />

                        <Col md={6}>
                            <center className="mt-2">
                                <IconButton
                                    disabled={!okToReject}
                                    icon="ban"
                                    variant={okToReject ? 'warning' : 'outline-warning'}
                                    onClick={rejeter}
                                >
                                    Rejeter
                                </IconButton>
                                <p>
                                    <small>
                                        <u>Critères à respecter pour rejeter:</u>
                                        <br />
                                        {commande.verificationContraintes.contraintes
                                            .filter((ctr) => ctr.idEtatFinal == 1)
                                            .map((ctr) => {
                                                return (
                                                    <Fragment key={ctr.idContrainte}>
                                                        <FontAwesomeIcon
                                                            icon={
                                                                ctr.contrainteRespectee == true
                                                                    ? 'check'
                                                                    : 'ban'
                                                            }
                                                            color={
                                                                ctr.contrainteRespectee == true
                                                                    ? 'green'
                                                                    : 'red'
                                                            }
                                                            className="me-2"
                                                        />
                                                        {ctr.libelleContrainte}
                                                        <br />
                                                    </Fragment>
                                                );
                                            })}
                                    </small>
                                </p>
                            </center>
                        </Col>
                        <Col md={6}>
                            <center className="mt-2">
                                <IconButton
                                    disabled={!okToAccept}
                                    icon="check"
                                    variant={okToAccept ? 'success' : 'outline-success'}
                                    onClick={accepter}
                                >
                                    Accepter
                                </IconButton>
                                <p>
                                    <small>
                                        <u>Critères à respecter pour accepter:</u>
                                        <br />
                                        {commande.verificationContraintes.contraintes
                                            .filter((ctr) => ctr.idEtatFinal == 3)
                                            .map((ctr) => {
                                                return (
                                                    <Fragment key={ctr.idContrainte}>
                                                        <FontAwesomeIcon
                                                            icon={
                                                                ctr.contrainteRespectee == true
                                                                    ? 'check'
                                                                    : 'ban'
                                                            }
                                                            color={
                                                                ctr.contrainteRespectee == true
                                                                    ? 'green'
                                                                    : 'red'
                                                            }
                                                            className="me-2"
                                                        />
                                                        {ctr.libelleContrainte}
                                                        <br />
                                                    </Fragment>
                                                );
                                            })}
                                    </small>
                                </p>
                            </center>
                        </Col>
                    </>
                ) : null}
            </Row>
        </>
    );
};

/**
 * Étape 4, validation : {@link Preparation} pour une nouvelle commande, sinon {@link Arbitrage}.
 *
 * @param {object} props
 * @param {number|string} props.idCommande Commande.
 * @param {object} props.commande Commande chargée (`detailsCommande`, `materiels`, `documents`, `timeLine`…).
 * @param {boolean} props.forceReadOnly Lecture seule (étape dépassée, ou utilisateur sans rôle à cette étape).
 * @param {Function} props.recharger Recharge la page après un enregistrement.
 */
const OneCommandeStep4Validation = ({ idCommande, commande, forceReadOnly, recharger }) => {
    if (commande.detailsCommande.idEtat == 1) {
        return (
            <Preparation
                idCommande={idCommande}
                commande={commande}
                forceReadOnly={forceReadOnly}
                recharger={recharger}
            />
        );
    } else {
        return (
            <Arbitrage
                idCommande={idCommande}
                commande={commande}
                forceReadOnly={forceReadOnly}
                recharger={recharger}
            />
        );
    }
};

export default OneCommandeStep4Validation;
