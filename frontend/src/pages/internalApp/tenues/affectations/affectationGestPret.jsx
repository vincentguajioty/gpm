import { useState } from 'react';
import { Button, Modal, Form, ButtonGroup, ToggleButton, Row, Col } from 'react-bootstrap';
import FalconCloseButton from 'components/common/FalconCloseButton';
import IconButton from 'components/common/IconButton';
import dayjs from 'helpers/dates';

import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { affectationsTenuesPretRep } from 'helpers/yupValidationSchema';

import DatePicker from 'react-datepicker';
import { registerLocale, setDefaultLocale } from 'react-datepicker';
import fr from 'date-fns/locale/fr';
registerLocale('fr', fr);
setDefaultLocale('fr');

import { Axios } from 'helpers/axios';
import { nl2br } from 'helpers/nl2br';

/**
 * Bouton et modale de réponse à une demande de prêt : accepter (dates de début et de fin confirmées, stock décompté
 * ou non) ou refuser, avec un message envoyé au demandeur (`tenues/reponseDemandePret`).
 *
 * @param {object} props
 * @param {number|string} props.idTenue Affectation.
 * @param {object} props.tenue Affectation (demande, motif, dates souhaitées).
 * @param {Function} props.recharger Recharge les données après un enregistrement.
 */
const AffectationGestionPret = ({ idTenue, tenue, recharger }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [showPretModal, setShowPretModal] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        reset,
        control,
    } = useForm({
        resolver: yupResolver(affectationsTenuesPretRep),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeurs = useWatch({ control });

    const handleClosePretModal = () => {
        setShowPretModal(false);
        setIsLoading(false);
        reset();
    };
    const handleShowPretModal = () => {
        setShowPretModal(true);
        setValue('reponseBinaire', true);
        setValue('dateAffectation', new Date(tenue.dateAffectation));
        setValue('dateRetour', new Date(tenue.dateRetour));
        setValue('decompteStock', true);
    };

    const enregistrerReponse = async (data) => {
        try {
            setIsLoading(true);

            await Axios.post('/tenues/reponseDemandePret', {
                idTenue: idTenue,
                reponseBinaire: data.reponseBinaire,
                reponseDetails: data.reponseDetails,
                dateAffectation: data.dateAffectation,
                dateRetour: data.dateRetour,
                decompteStock: data.decompteStock,
            });

            recharger();
            handleClosePretModal();
            setIsLoading(false);
            reset();
        } catch (e) {
            console.log(e);
        }
    };

    return (
        <>
            <IconButton
                icon="clock"
                size="sm"
                variant="warning"
                className="me-1 mb-1"
                onClick={handleShowPretModal}
            >
                Gérer le prêt
            </IconButton>

            <Modal
                show={showPretModal}
                onHide={handleClosePretModal}
                backdrop="static"
                keyboard={false}
                size="lg"
            >
                <Modal.Header>
                    <Modal.Title>Gérer la demande de prêt</Modal.Title>
                    <FalconCloseButton onClick={handleClosePretModal} />
                </Modal.Header>
                <Modal.Body>
                    <u>Motif de la demande:</u>
                    <p>
                        <i>{nl2br(tenue.demandeBenevolePretMotif)}</i>
                    </p>
                    <p>
                        Du {dayjs(tenue.dateAffectation).format('DD/MM/YYYY')} au{' '}
                        {dayjs(tenue.dateRetour).format('DD/MM/YYYY')}
                    </p>

                    <hr />

                    <Form onSubmit={handleSubmit(enregistrerReponse)}>
                        <Form.Group className="mb-1">
                            <ButtonGroup>
                                <ToggleButton
                                    key="ok"
                                    id="reponseOk"
                                    variant={
                                        valeurs.reponseBinaire === true
                                            ? 'success'
                                            : 'outline-success'
                                    }
                                    name="reponseBinaire"
                                    type="radio"
                                    value={true}
                                    checked={valeurs.reponseBinaire === true}
                                    onChange={() => {
                                        setValue('reponseBinaire', true);
                                    }}
                                    size="sm"
                                >
                                    ACCEPTE
                                </ToggleButton>
                                <ToggleButton
                                    key="ko"
                                    id="reponseKo"
                                    variant={
                                        valeurs.reponseBinaire === false
                                            ? 'danger'
                                            : 'outline-danger'
                                    }
                                    name="reponseBinaire"
                                    type="radio"
                                    value={false}
                                    checked={valeurs.reponseBinaire === false}
                                    onChange={() => {
                                        setValue('reponseBinaire', false);
                                    }}
                                    size="sm"
                                >
                                    REFUSE
                                </ToggleButton>
                            </ButtonGroup>
                            <small className="text-danger">{errors.reponseBinaire?.message}</small>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Réponse envoyée au demandeur:</Form.Label>
                            <Form.Control
                                size="sm"
                                as="textarea"
                                rows={3}
                                name={'reponseDetails'}
                                id={'reponseDetails'}
                                {...register('reponseDetails')}
                                placeholder="Expliquez votre déicision et donnez les prochaines étapes et instructions"
                            />
                            <small className="text-danger">{errors.reponseDetails?.message}</small>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Row>
                                <Col md={6}>
                                    <Form.Label>Confirmez la date de début de prêt:</Form.Label>
                                    <DatePicker
                                        selected={valeurs.dateAffectation}
                                        onChange={(date) => setValue('dateAffectation', date)}
                                        formatWeekDay={(day) => day.slice(0, 3)}
                                        className="form-control"
                                        placeholderText="Choisir une date"
                                        dateFormat="dd/MM/yyyy"
                                        fixedHeight
                                        locale="fr"
                                    />
                                    <br />
                                    <small className="text-danger">
                                        {errors.dateAffectation?.message}
                                    </small>
                                </Col>
                                <Col md={6}>
                                    <Form.Label>Confirmez la date de fin de prêt:</Form.Label>
                                    <DatePicker
                                        selected={valeurs.dateRetour}
                                        onChange={(date) => setValue('dateRetour', date)}
                                        formatWeekDay={(day) => day.slice(0, 3)}
                                        className="form-control"
                                        placeholderText="Choisir une date"
                                        dateFormat="dd/MM/yyyy"
                                        fixedHeight
                                        locale="fr"
                                    />
                                    <br />
                                    <small className="text-danger">
                                        {errors.dateRetour?.message}
                                    </small>
                                </Col>
                            </Row>
                        </Form.Group>

                        {valeurs.reponseBinaire === true ? (
                            <Form.Group className="mb-1">
                                <ButtonGroup>
                                    <ToggleButton
                                        key="ok"
                                        id="decompteOk"
                                        variant={
                                            valeurs.decompteStock === true
                                                ? 'success'
                                                : 'outline-success'
                                        }
                                        name="decompteStock"
                                        type="radio"
                                        value={true}
                                        checked={valeurs.decompteStock === true}
                                        onChange={() => {
                                            setValue('decompteStock', true);
                                        }}
                                        size="sm"
                                    >
                                        Décompter si possible le stock
                                    </ToggleButton>
                                    <ToggleButton
                                        key="ko"
                                        id="decompteKo"
                                        variant={
                                            valeurs.decompteStock === false
                                                ? 'warning'
                                                : 'outline-warning'
                                        }
                                        name="decompteStock"
                                        type="radio"
                                        value={false}
                                        checked={valeurs.decompteStock === false}
                                        onChange={() => {
                                            setValue('decompteStock', false);
                                        }}
                                        size="sm"
                                    >
                                        Ne pas décompter le stock
                                    </ToggleButton>
                                </ButtonGroup>
                                <small className="text-danger">
                                    {errors.decompteStock?.message}
                                </small>
                            </Form.Group>
                        ) : null}

                        <div className="d-grid gap-2 mt-3">
                            <Button
                                variant="primary"
                                className="me-2 mb-1"
                                type="submit"
                                disabled={isLoading}
                            >
                                {isLoading ? 'Patientez...' : 'Enregistrer'}
                            </Button>
                        </div>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        variant="secondary"
                        onClick={handleClosePretModal}
                    >
                        Annuler
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default AffectationGestionPret;
