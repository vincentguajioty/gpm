import { useState } from 'react';
import { Button, Form, Modal } from 'react-bootstrap';
import FalconCloseButton from 'components/common/FalconCloseButton';
import IconButton from 'components/common/IconButton';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { aesFournisseursKeyUpdateModalForm } from 'helpers/yupValidationSchema';

import { Axios } from 'helpers/axios';

import AesFournisseursService from 'services/aesFournisseursService';

/**
 * Bouton et modale de changement de la clé de chiffrement AES : nouvelle clé saisie deux fois
 * (`fournisseurs/changeKey`).
 *
 * @param {object} props
 * @param {Function} props.recharger Recharge les données après un enregistrement.
 * @param {boolean} props.isLoading Enregistrement en cours (boutons désactivés).
 * @param {(enCours: boolean) => void} props.setIsLoading Signale un enregistrement en cours.
 */
const AesFournisseursChangeKey = ({ recharger, isLoading, setIsLoading }) => {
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
        resolver: yupResolver(aesFournisseursKeyUpdateModalForm),
    });

    const keyUpdate = async (data) => {
        try {
            setIsLoading(true);

            const getToken = await Axios.post('/fournisseurs/changeKey', {
                aesKey: data.aesKey,
                aesToken: AesFournisseursService.aesToken,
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
                variant="outline-warning"
                icon="unlock-alt"
                onClick={handleShowModal}
                className="me-1"
            >
                Modifier la clef de chiffrement
            </IconButton>

            <Modal
                show={showModal}
                onHide={handleCloseModal}
                backdrop="static"
                keyboard={false}
            >
                <Form onSubmit={handleSubmit(keyUpdate)}>
                    <Modal.Header>
                        <Modal.Title>Modifier la clef de chiffrement</Modal.Title>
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
                            {isLoading ? 'Patientez...' : 'Modifier la clef'}
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>
        </>
    );
};

export default AesFournisseursChangeKey;
