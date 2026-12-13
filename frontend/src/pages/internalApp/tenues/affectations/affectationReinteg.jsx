import { useState } from 'react';
import { Button, Modal } from 'react-bootstrap';
import FalconCloseButton from 'components/common/FalconCloseButton';
import IconButton from 'components/common/IconButton';
import { tenuesAffectationsDelete } from 'helpers/deleteModalWarningContent';

import { Axios } from 'helpers/axios';

/**
 * Bouton et confirmation de fin d'affectation avec réintégration de l'élément au stock
 * (`tenues/deleteAffectations`, `reintegration: true`).
 *
 * @param {object} props
 * @param {number|string} props.idTenue Affectation.
 * @param {Function} props.recharger Recharge les données après un enregistrement.
 */
const AffectationReintegrer = ({ idTenue, recharger }) => {
    const [isLoading, setIsLoading] = useState(false);

    /* DELETE avec reIntégration */
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    const handleCloseDeleteModal = () => {
        setShowDeleteModal(false);
        setIsLoading(false);
    };
    const handleShowDeleteModal = () => {
        setShowDeleteModal(true);
    };

    const supprimerEntree = async () => {
        try {
            setIsLoading(true);

            await Axios.post('/tenues/deleteAffectations', {
                idTenue: idTenue,
                reintegration: true,
            });

            recharger();
            handleCloseDeleteModal();
            setIsLoading(false);
        } catch (e) {
            console.log(e);
        }
    };
    return (
        <>
            <IconButton
                icon="recycle"
                size="sm"
                variant="outline-primary"
                className="me-1"
                onClick={handleShowDeleteModal}
            />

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
                <Modal.Body>{tenuesAffectationsDelete}</Modal.Body>
                <Modal.Footer>
                    <Button
                        variant="secondary"
                        onClick={handleCloseDeleteModal}
                    >
                        Annuler
                    </Button>
                    <Button
                        variant="danger"
                        onClick={supprimerEntree}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Patientez...' : 'Supprimer'}
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default AffectationReintegrer;
