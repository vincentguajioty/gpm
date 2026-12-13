import { useState } from 'react';
import { Button, Modal } from 'react-bootstrap';
import FalconCloseButton from 'components/common/FalconCloseButton';
import IconButton from 'components/common/IconButton';

import { Axios } from 'helpers/axios';

/**
 * Bouton « Le bénévole a tout rendu » et confirmation : toutes les affectations de la personne sont closes et les
 * éléments réintégrés au stock (`tenues/deleteMassifAffectations`).
 *
 * @param {object} props
 * @param {number|string} props.displayIdExterne Personne dont les affectations sont affichées.
 * @param {Function} props.recharger Recharge les données après un enregistrement.
 */
const AffectationDeleteMassif = ({ displayIdExterne, recharger }) => {
    /* Actions massives - DELETE avec reIntégration */
    const [showDeleteMassifModal, setShowDeleteMassifModal] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleCloseDeleteMassifModal = () => {
        setShowDeleteMassifModal(false);
        setIsLoading(false);
    };
    const handleShowDeleteMassifModal = () => {
        setShowDeleteMassifModal(true);
    };

    const supprimerMassivementEntree = async () => {
        try {
            setIsLoading(true);

            await Axios.post('/tenues/deleteMassifAffectations', {
                idExterne: displayIdExterne || null,
            });

            recharger();
            handleCloseDeleteMassifModal();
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
                onClick={handleShowDeleteMassifModal}
            >
                Le bénévole a tout rendu
            </IconButton>

            <Modal
                show={showDeleteMassifModal}
                onHide={handleCloseDeleteMassifModal}
                backdrop="static"
                keyboard={false}
            >
                <Modal.Header>
                    <Modal.Title>Suppression massive</Modal.Title>
                    <FalconCloseButton onClick={handleCloseDeleteMassifModal} />
                </Modal.Header>
                <Modal.Body>
                    La personne vous a retourné l'intégralité des éléments de tenue qui lui étaient
                    affectés. Tous les éléments vont être réintégrés au stock.
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        variant="secondary"
                        onClick={handleCloseDeleteMassifModal}
                    >
                        Annuler
                    </Button>
                    <Button
                        variant="danger"
                        onClick={supprimerMassivementEntree}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Patientez...' : 'Supprimer'}
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default AffectationDeleteMassif;
