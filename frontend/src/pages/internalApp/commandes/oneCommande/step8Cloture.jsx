import { Row, Col } from 'react-bootstrap';
import { Lottie } from 'lottie-react';
import lottieClos from 'components/widgets/lottie-commandeClose';
import lottieAnnule from 'components/widgets/lottie-commandeAbandonnee';

/**
 * Étape 8 : « Cette commande est close » ou « Cette commande est abandonnée » (animation).
 *
 * @param {object} props
 * @param {object} props.commande Commande chargée.
 */
const OneCommandeStep8Cloture = ({ commande }) => {
    if (commande.detailsCommande.idEtat == 7) {
        return (
            <>
                <Row className="mt-3">
                    <Col className="text-center">
                        <center>
                            <div className="wizard-lottie-wrapper w-25">
                                <div className="wizard-lottie mx-auto">
                                    <Lottie
                                        src={lottieClos}
                                        autoplay
                                        loop={true}
                                    />
                                </div>
                            </div>
                            <h4 className="mb-1 mt-3">Cette commande est close</h4>
                        </center>
                    </Col>
                </Row>
            </>
        );
    }

    if (commande.detailsCommande.idEtat == 8) {
        return (
            <>
                <Row className="mt-3">
                    <Col className="text-center">
                        <center>
                            <div className="wizard-lottie-wrapper w-25">
                                <div className="wizard-lottie mx-auto">
                                    <Lottie
                                        src={lottieAnnule}
                                        autoplay
                                        loop={true}
                                    />
                                </div>
                            </div>
                            <h4 className="mb-1 mt-3">Cette commande est abandonnée</h4>
                        </center>
                    </Col>
                </Row>
            </>
        );
    }
};

export default OneCommandeStep8Cloture;
