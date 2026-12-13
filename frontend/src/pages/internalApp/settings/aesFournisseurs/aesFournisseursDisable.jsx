import { useState } from 'react';
import { Button, Modal } from 'react-bootstrap';
import FalconCloseButton from 'components/common/FalconCloseButton';
import IconButton from 'components/common/IconButton';
import { appliConfAESDrop } from 'helpers/deleteModalWarningContent';

import AesFournisseursService from 'services/aesFournisseursService';

import { Axios } from 'helpers/axios';

/**
 * Bouton et confirmation de désactivation du chiffrement AES, avec suppression des informations chiffrées
 * (`fournisseurs/disableAesAndDelete`).
 *
 * @param {object} props
 * @param {Function} props.recharger Recharge les données après un enregistrement.
 * @param {boolean} props.isLoading Enregistrement en cours (boutons désactivés).
 * @param {(enCours: boolean) => void} props.setIsLoading Signale un enregistrement en cours.
 */
const AesFournisseursDisable = ({ recharger, isLoading, setIsLoading }) => {
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    const handleCloseDeleteModal = () => {
        setShowDeleteModal(false);
        setIsLoading(false);
    };
    const handleShowDeleteModal = () => {
        setShowDeleteModal(true);
    };

    const disabledAES = async () => {
        try {
            setIsLoading(true);

            await Axios.post('/fournisseurs/disableAesAndDelete', {
                aesToken: AesFournisseursService.aesToken,
            });

            sessionStorage.removeItem('aesToken');
            sessionStorage.removeItem('aesTokenValidUntil');

            handleCloseDeleteModal();
            setIsLoading(false);
            recharger();
        } catch (e) {
            console.log(e);
        }
    };

    return (
        <>
            <IconButton
                variant="outline-danger"
                icon="trash"
                onClick={handleShowDeleteModal}
                className="me-1"
            >
                Désactiver la fonctionnalité et supprimer les données
            </IconButton>

            <Modal
                show={showDeleteModal}
                onHide={handleCloseDeleteModal}
                backdrop="static"
                keyboard={false}
            >
                <Modal.Header>
                    <Modal.Title>Suppression</Modal.Title>
                    <FalconCloseButton onClick={handleCloseDeleteModal} />
                </Modal.Header>
                <Modal.Body>{appliConfAESDrop}</Modal.Body>
                <Modal.Footer>
                    <Button
                        variant="secondary"
                        onClick={handleCloseDeleteModal}
                    >
                        Annuler
                    </Button>
                    <Button
                        variant="danger"
                        onClick={disabledAES}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Patientez...' : 'Supprimer'}
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default AesFournisseursDisable;
