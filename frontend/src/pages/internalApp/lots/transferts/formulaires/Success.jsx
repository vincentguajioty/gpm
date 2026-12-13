import { Button, Col, Row } from 'react-bootstrap';
import { Lottie } from 'lottie-react';
import celebration from 'components/widgets/lottie-celebration';

/**
 * Dernière étape du transfert : « Transfert effectué ! » (animation) et bouton de fermeture.
 *
 * @param {object} props
 * @param {Function} props.handleCloseModal Ferme l'assistant.
 */
const Success = ({ handleCloseModal }) => {
    const emptyData = () => {
        handleCloseModal();
    };

    return (
        <>
            <Row>
                <Col className="text-center">
                    <div className="wizard-lottie-wrapper">
                        <div className="wizard-lottie mx-auto">
                            <Lottie
                                src={celebration}
                                autoplay
                                loop={true}
                            />
                        </div>
                    </div>
                    <h4 className="mb-1">Transfert effectué !</h4>
                    <Button
                        color="primary"
                        className="px-5 my-3"
                        onClick={emptyData}
                    >
                        Fermer
                    </Button>
                </Col>
            </Row>
        </>
    );
};

export default Success;
