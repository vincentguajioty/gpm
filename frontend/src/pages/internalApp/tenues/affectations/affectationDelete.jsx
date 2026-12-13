import { useState } from 'react';
import { Button, Modal } from 'react-bootstrap';
import FalconCloseButton from 'components/common/FalconCloseButton';
import IconButton from 'components/common/IconButton';
import { tenuesAffectationsDefinitiveDelete } from 'helpers/deleteModalWarningContent';

import { Axios } from 'helpers/axios';

/**
 * Bouton et confirmation de suppression définitive d'une affectation, sans retour au stock
 * (`tenues/deleteAffectations`, `reintegration: false`).
 *
 * @param {object} props
 * @param {number|string} props.idTenue Affectation.
 * @param {Function} props.recharger Recharge les données après un enregistrement.
 */
const AffectationDelete = ({ idTenue, recharger }) => {
    const [isLoading, setIsLoading] = useState(false);

    /* DELETE définitive */
    const [showDefinitiveDeleteModal, setShowDefinitiveDeleteModal] = useState(false);

    const handleCloseDefinitiveDeleteModal = () => {
        setShowDefinitiveDeleteModal(false);
        setIsLoading(false);
    };
    const handleShowDefinitiveDeleteModal = () => {
        setShowDefinitiveDeleteModal(true);
    };

    const supprimerDefinitivementEntree = async () => {
        try {
            setIsLoading(true);

            await Axios.post('/tenues/deleteAffectations', {
                idTenue: idTenue,
                reintegration: false,
            });

            recharger();
            handleCloseDefinitiveDeleteModal();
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
                onClick={handleShowDefinitiveDeleteModal}
            />

            <Modal
                show={showDefinitiveDeleteModal}
                onHide={handleCloseDefinitiveDeleteModal}
                backdrop="static"
                keyboard={false}
            >
                <Modal.Header>
                    <Modal.Title>Suppression</Modal.Title>
                    <FalconCloseButton onClick={handleCloseDefinitiveDeleteModal} />
                </Modal.Header>
                <Modal.Body>{tenuesAffectationsDefinitiveDelete}</Modal.Body>
                <Modal.Footer>
                    <Button
                        variant="secondary"
                        onClick={handleCloseDefinitiveDeleteModal}
                    >
                        Annuler
                    </Button>
                    <Button
                        variant="danger"
                        onClick={supprimerDefinitivementEntree}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Patientez...' : 'Supprimer'}
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default AffectationDelete;
