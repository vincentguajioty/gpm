import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { useNavigate, Navigate } from 'react-router';
import { Row, Col, Alert } from 'react-bootstrap';
import HabilitationService from 'services/habilitationsService';
import ConfigurationService from 'services/configurationService';
import Flex from 'components/common/Flex';
import imgIncident from 'assets/img/publicLandingPage/imgIncident.png';
import imgConsommation from 'assets/img/publicLandingPage/imgConsommation.png';
import imgConnexion from 'assets/img/publicLandingPage/imgConnexion.png';
import imgTenues from 'assets/img/publicLandingPage/imgTenues.png';
import { Lottie } from 'lottie-react';
import lottieMnt from 'components/widgets/lottie-maintenance';

import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';

import { Axios } from 'helpers/axios';
import { nl2br } from 'helpers/nl2br';

/**
 * Page `/` (accueil de l'espace public) : messages publics (`messagesGeneraux/getMessagesPublics`) et tuiles vers
 * les services ouverts au public selon la configuration (rapport de consommation, incident matériel, gestion des
 * tenues) et vers la connexion de l'équipe logistique. En maintenance : seul un message est affiché.
 */
const Landing = () => {
    const navigate = useNavigate();

    const [messagesGeneraux, setMessagesGeneraux] = useState([]);

    const initPage = useCallback(async (estActif = () => true) => {
        try {
            let getMessages = await Axios.get('/messagesGeneraux/getMessagesPublics');
            if (!estActif()) {
                return;
            }
            setMessagesGeneraux(getMessages.data);
        } catch (error) {
            console.log(error);
        }
    }, []);

    const goIncident = () => {
        navigate('/incidentPublic');
    };
    const goDeclaration = () => {
        navigate('/consoPublic');
    };
    const goTenues = () => {
        navigate('/tenuesPublic');
    };
    const goBackEnd = () => {
        navigate(HabilitationService.habilitations ? '/home' : '/login');
    };

    useChargement(initPage);

    if (ConfigurationService.config) {
        if (ConfigurationService.config.maintenance) {
            return (
                <>
                    <center>
                        <div className="display-1 text-300 fs-error w-50">
                            <Lottie
                                src={lottieMnt}
                                autoplay
                                loop={true}
                            />
                        </div>
                        <hr />
                        <p className="lead mt-4 text-800 font-sans-serif fw-semi-bold">
                            L'application est actuellement en maintenance. Merci de revenir plus
                            tard.
                        </p>
                    </center>
                </>
            );
        } else {
            return (
                <>
                    {!ConfigurationService.config['alertes_benevoles_lots'] &&
                    !ConfigurationService.config['alertes_benevoles_vehicules'] &&
                    !ConfigurationService.config['alertes_benevoles_vhf'] &&
                    !ConfigurationService.config['consommation_benevoles'] &&
                    !ConfigurationService.config['tenues_benevoles_suivi'] ? (
                        <Navigate
                            replace
                            to="/home"
                        />
                    ) : null}

                    <Row className="justify-content-center text-center mb-3 mt-3">
                        <Col
                            lg={8}
                            xl={7}
                            xxl={6}
                            className="col-xxl-6"
                        >
                            <h1 className="fs-2 fs-sm-4 fs-md-5">
                                Bienvenue sur {window.__ENV__.APP_NAME}
                            </h1>
                        </Col>
                    </Row>

                    <Row className="justify-content-center text-center">
                        <Col
                            lg={12}
                            className="mb-2"
                        >
                            {messagesGeneraux.map((message) => {
                                return (
                                    <Alert
                                        key={message.idMessage}
                                        variant={message.couleurMessageType}
                                    >
                                        {nl2br(message.corpsMessage)}
                                    </Alert>
                                );
                            })}
                        </Col>

                        {ConfigurationService.config['consommation_benevoles'] ? (
                            <Col
                                lg={4}
                                className="mb-2"
                            >
                                <Flex
                                    alignItems="center"
                                    className="px-4 py-x1 bg-light rounded-3 border position-relative"
                                >
                                    <img
                                        src={imgConsommation}
                                        alt=""
                                        width="39"
                                    />
                                    <div className="ms-3 my-x1">
                                        <h5 className="fs-0 fw-semi-bold mb-2">
                                            <a
                                                onClick={goDeclaration}
                                                className="text-900 hover-primary stretched-link"
                                            >
                                                Rapport de consommation
                                            </a>
                                        </h5>
                                        <h6 className="mb-0 text-600">
                                            Je souhaite tracer une consommation de matériel lors
                                            d'un évènement.
                                        </h6>
                                    </div>
                                </Flex>
                            </Col>
                        ) : null}

                        {ConfigurationService.config['alertes_benevoles_lots'] ||
                        ConfigurationService.config['alertes_benevoles_vehicules'] ||
                        ConfigurationService.config['alertes_benevoles_vhf'] ? (
                            <Col
                                lg={4}
                                className="mb-2"
                            >
                                <Flex
                                    alignItems="center"
                                    className="px-4 py-x1 bg-light rounded-3 border position-relative"
                                >
                                    <img
                                        src={imgIncident}
                                        alt=""
                                        width="39"
                                    />
                                    <div className="ms-3 my-x1">
                                        <h5 className="fs-0 fw-semi-bold mb-2">
                                            <a
                                                onClick={goIncident}
                                                className="text-900 hover-primary stretched-link"
                                            >
                                                Incident Matériel
                                            </a>
                                        </h5>
                                        <h6 className="mb-0 text-600">
                                            J'ai rencontré un incident matériel et souhaite le
                                            remonter à l'équipe logistique.
                                        </h6>
                                    </div>
                                </Flex>
                            </Col>
                        ) : null}

                        {ConfigurationService.config['tenues_benevoles_suivi'] ? (
                            <Col
                                lg={4}
                                className="mb-2"
                            >
                                <Flex
                                    alignItems="center"
                                    className="px-4 py-x1 bg-light rounded-3 border position-relative"
                                >
                                    <img
                                        src={imgTenues}
                                        alt=""
                                        width="39"
                                    />
                                    <div className="ms-3 my-x1">
                                        <h5 className="fs-0 fw-semi-bold mb-2">
                                            <a
                                                onClick={goTenues}
                                                className="text-900 hover-primary stretched-link"
                                            >
                                                Gestion tenues
                                            </a>
                                        </h5>
                                        <h6 className="mb-0 text-600">
                                            Je souhaite gérer les éléments de tenue qui me sont
                                            affectés.
                                        </h6>
                                    </div>
                                </Flex>
                            </Col>
                        ) : null}

                        <Col
                            lg={4}
                            className="mb-2"
                        >
                            <Flex
                                alignItems="center"
                                className="px-4 py-x1 bg-light rounded-3 border position-relative"
                            >
                                <img
                                    src={imgConnexion}
                                    alt=""
                                    width="39"
                                />
                                <div className="ms-3 my-x1">
                                    <h5 className="fs-0 fw-semi-bold mb-2">
                                        <a
                                            onClick={goBackEnd}
                                            className="text-900 hover-primary stretched-link"
                                        >
                                            Equipe logistique
                                        </a>
                                    </h5>
                                    <h6 className="mb-0 text-600">
                                        Je fais partie de l'équipe logistique et je souhaite me
                                        connecter à l'outil.
                                    </h6>
                                </div>
                            </Flex>
                        </Col>
                    </Row>
                </>
            );
        }
    } else {
        return <LoaderInfiniteLoop />;
    }
};

export default Landing;
