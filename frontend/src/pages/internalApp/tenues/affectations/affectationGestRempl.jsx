import { useState } from 'react';
import { Button, Modal, Form, ButtonGroup, ToggleButton } from 'react-bootstrap';
import FalconCloseButton from 'components/common/FalconCloseButton';
import IconButton from 'components/common/IconButton';

import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { affectationsTenuesRemplRep } from 'helpers/yupValidationSchema';

import { Axios } from 'helpers/axios';
import { nl2br } from 'helpers/nl2br';

/**
 * Bouton et modale de réponse à une demande de remplacement : accepter ou refuser, avec un message envoyé au
 * demandeur (`tenues/reponseDemandeRemplacement`). Le retour au stock et la nouvelle affectation restent à faire.
 *
 * @param {object} props
 * @param {number|string} props.idTenue Affectation.
 * @param {object} props.tenue Affectation (demande, motif).
 * @param {Function} props.recharger Recharge les données après un enregistrement.
 */
const AffectationGestionRemplacement = ({ idTenue, tenue, recharger }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [showRemplModal, setShowRemplModal] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        reset,
        control,
    } = useForm({
        resolver: yupResolver(affectationsTenuesRemplRep),
    });
    // Valeurs du formulaire, suivies pendant le rendu (remplace watch, que le compilateur React ne sait pas analyser)
    const valeurs = useWatch({ control });

    const handleCloseRemplModal = () => {
        setShowRemplModal(false);
        setIsLoading(false);
        reset();
    };
    const handleShowRemplModal = () => {
        setShowRemplModal(true);
        setValue('reponseBinaire', true);
    };

    const enregistrerReponse = async (data) => {
        try {
            setIsLoading(true);

            await Axios.post('/tenues/reponseDemandeRemplacement', {
                idTenue: idTenue,
                reponseBinaire: data.reponseBinaire,
                reponseDetails: data.reponseDetails,
            });

            recharger();
            handleCloseRemplModal();
            setIsLoading(false);
            reset();
        } catch (e) {
            console.log(e);
        }
    };

    return (
        <>
            <IconButton
                icon="recycle"
                size="sm"
                variant="warning"
                className="me-1 mb-1"
                onClick={handleShowRemplModal}
            >
                Gérer le remplacement
            </IconButton>

            <Modal
                show={showRemplModal}
                onHide={handleCloseRemplModal}
                backdrop="static"
                keyboard={false}
                size="lg"
            >
                <Modal.Header>
                    <Modal.Title>Gérer la demande de remplacement</Modal.Title>
                    <FalconCloseButton onClick={handleCloseRemplModal} />
                </Modal.Header>
                <Modal.Body>
                    <u>Motif de la demande:</u>
                    <p>
                        <i>{nl2br(tenue.demandeBenevoleRemplacementMotif)}</i>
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

                        {valeurs.reponseBinaire === true ? (
                            <i>
                                Une fois validé, pensez à gérer le retour au stock de l'élément,
                                l'affectation de l'élément suivant, ...
                            </i>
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
                        onClick={handleCloseRemplModal}
                    >
                        Annuler
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default AffectationGestionRemplacement;
