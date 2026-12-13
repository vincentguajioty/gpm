import FalconCloseButton from 'components/common/FalconCloseButton';
import Flex from 'components/common/Flex';
import { Lottie } from 'lottie-react';
import { Modal } from 'react-bootstrap';
import animationData from 'components/widgets/lottie-warning-light.json';

/**
 * Modale « Retour arrière impossible » de l'assistant de transfert (après l'enregistrement).
 *
 * @param {object} props
 * @param {boolean} props.modal Modale ouverte.
 * @param {(ouverte: boolean) => void} props.setModal Ouvre ou ferme la modale.
 */
const TransfertsMaterielsOpeNonRetour = ({ modal, setModal }) => {
    return (
        <Modal
            show={modal}
            centered
            dialogClassName="wizard-modal"
        >
            <Modal.Body className="p-4">
                <FalconCloseButton
                    size="sm"
                    className="position-absolute top-0 end-0 me-2 mt-2"
                    onClick={() => setModal(!modal)}
                />
                <Flex
                    justifyContent="center"
                    alignItems="center"
                >
                    <Lottie
                        src={animationData}
                        autoplay
                        loop={true}
                        style={{ width: '100px' }}
                    />
                    <p className="mb-0 flex-1">
                        Retour arrière impossible. Cliquez sur Annuler en bas à gauche puis
                        recommencez.
                    </p>
                </Flex>
            </Modal.Body>
        </Modal>
    );
};

export default TransfertsMaterielsOpeNonRetour;
