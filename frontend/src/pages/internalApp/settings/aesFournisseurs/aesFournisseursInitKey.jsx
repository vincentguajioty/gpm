import { useState } from 'react';
import { Button, Form, Modal } from 'react-bootstrap';
import FalconCloseButton from 'components/common/FalconCloseButton';
import IconButton from 'components/common/IconButton';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { aesFournisseursKeyInitModalForm } from 'helpers/yupValidationSchema';

import { Axios } from 'helpers/axios';

import AesFournisseursService from 'services/aesFournisseursService';

/**
 * Bouton et modale d'activation du chiffrement AES des informations des fournisseurs : clé saisie deux fois
 * (`fournisseurs/initKey`).
 *
 * @param {object} props
 * @param {Function} props.recharger Recharge les données après un enregistrement.
 * @param {boolean} props.isLoading Enregistrement en cours (boutons désactivés).
 * @param {(enCours: boolean) => void} props.setIsLoading Signale un enregistrement en cours.
 */
const AesFournisseursInitKey = ({ recharger, isLoading, setIsLoading }) => {
    const [showModal, setShowModal] = useState(false);
    const handleCloseModal = () => {
        setShowModal(false);
        setIsLoading(false);
        reset();
    };
    const handleShowModal = () => {
        setShowModal(true);
    };

    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm({
        resolver: yupResolver(aesFournisseursKeyInitModalForm),
    });

    const keyInit = async (data) => {
        try {
            setIsLoading(true);

            const getToken = await Axios.post('/fournisseurs/initKey', {
                aesKey: data.aesKey,
            });

            if (getToken.data.auth && getToken.data.auth === true) {
                AesFournisseursService.setAesToken(getToken.data.aesToken);
                AesFournisseursService.setAesTokenValidUntil(getToken.data.aesTokenValidUntil);
                handleCloseModal();
                recharger();
            } else {
                reset();
            }

            setIsLoading(false);
        } catch (e) {
            console.log(e);
        }
    };

    return (
        <>
            <IconButton
                variant="outline-success"
                icon="unlock-alt"
                onClick={handleShowModal}
                className="me-1"
            >
                Activer le service en définissant une clef de chiffrement
            </IconButton>

            <Modal
                show={showModal}
                onHide={handleCloseModal}
                backdrop="static"
                keyboard={false}
            >
                <Form onSubmit={handleSubmit(keyInit)}>
                    <Modal.Header>
                        <Modal.Title>
                            Activer le service en définissant une clef de chiffrement
                        </Modal.Title>
                        <FalconCloseButton onClick={handleCloseModal} />
                    </Modal.Header>
                    <Modal.Body>
                        <Form.Group className="mt-1 mb-3">
                            <Form.Label>Nouvelle clef:</Form.Label>
                            <Form.Control
                                type="text"
                                id="aesKey"
                                name="aesKey"
                                {...register('aesKey')}
                            />
                            <small className="text-danger">{errors.aesKey?.message}</small>
                        </Form.Group>
                        <Form.Group className="mt-1 mb-3">
                            <Form.Label>Confirmation de la nouvelle clef:</Form.Label>
                            <Form.Control
                                type="text"
                                id="aesKeyConfirmed"
                                name="aesKeyConfirmed"
                                {...register('aesKeyConfirmed')}
                            />
                            <small className="text-danger">{errors.aesKeyConfirmed?.message}</small>
                        </Form.Group>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button
                            variant="secondary"
                            onClick={handleCloseModal}
                        >
                            Annuler
                        </Button>
                        <Button
                            variant="warning"
                            type="submit"
                            disabled={isLoading}
                        >
                            {isLoading ? 'Patientez...' : 'Définir la clef'}
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>
        </>
    );
};

export default AesFournisseursInitKey;
