import { useState } from 'react';
import { Modal, Button } from 'react-bootstrap';
import IconButton from 'components/common/IconButton';
import { reserveMaterielDelete } from 'helpers/deleteModalWarningContent';

import { Axios } from 'helpers/axios';

/**
 * Bouton et confirmation de suppression d'un matériel de réserve (`reserves/materielsReservesDelete`).
 *
 * @param {object} props
 * @param {number|string} props.idReserveElement Matériel.
 * @param {Function} props.recharger Recharge les données après un enregistrement.
 */
const ReservesMaterielsDeleteModal = ({ idReserveElement, recharger }) => {
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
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

            await Axios.post('/reserves/materielsReservesDelete', {
                idReserveElement: idReserveElement,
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
                icon="trash"
                size="sm"
                variant="outline-danger"
                className="me-1"
                onClick={handleShowDeleteModal}
            />

            <Modal
                show={showDeleteModal}
                onHide={handleCloseDeleteModal}
                backdrop="static"
                keyboard={false}
            >
                <Modal.Header closeButton>
                    <Modal.Title>Suppression</Modal.Title>
                </Modal.Header>
                <Modal.Body>{reserveMaterielDelete}</Modal.Body>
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

export default ReservesMaterielsDeleteModal;
