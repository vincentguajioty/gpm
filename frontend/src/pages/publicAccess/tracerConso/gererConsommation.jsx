import { useState, useEffect, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { Link, useParams } from 'react-router';
import { Row, Col, Alert } from 'react-bootstrap';
import PageHeader from 'components/common/PageHeader';
import dayjs from 'helpers/dates';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';

import { Axios } from 'helpers/axios';
import socketIO from 'socket.io-client';

import AjouterConsommable from './ajouterConsommable';
import AfficherConsommable from './afficherConsommation';
import GestionReappro from './gererReappro';
import ConfigurationService from 'services/configurationService';

/**
 * Page `/consoPublic/:idConsommation` : rapport de consommation d'un évènement, partagé en temps réel entre les
 * participants (salon socket `consommation-<id>`). En-tête avec QR code de la page ; pendant la saisie : ajout ({@link
 * AjouterConsommable}) et liste du matériel utilisé ({@link AfficherConsommable}) ; une fois la saisie validée :
 * reconditionnement depuis les réserves ({@link GestionReappro}) ; rapport clos : lien de retour à l'accueil.
 */
const GererConsommation = () => {
    let { idConsommation } = useParams();

    const [isLoading, setIsLoading] = useState(true);
    const [consommation, setConsommation] = useState([]);

    const [socket, setSocket] = useState(undefined);

    const initPage = useCallback(
        async (estActif = () => true) => {
            try {
                const tempSocket = socketIO.connect(window.__ENV__.APP_BACKEND_URL, {
                    withCredentials: true,
                    extraHeaders: {
                        token: 'PUBLIC_ACCESS',
                    },
                });
                await tempSocket.emit(
                    'consommation_join_evenement',
                    'consommation-' + idConsommation,
                );
                if (!estActif()) {
                    return;
                }
                setSocket(tempSocket);

                let getData = await Axios.post('/consommations/getOneConso', {
                    idConsommation: idConsommation,
                });
                if (!estActif()) {
                    return;
                }
                setConsommation(getData.data);

                setIsLoading(false);
            } catch (error) {
                console.log(error);
            }
        },
        [idConsommation],
    );

    useChargement(initPage);

    const getListeLotsImpactesFromElements = (elements) => {
        let lots = [];
        for (const element of elements) {
            if (!lots.some((item) => item.idLot == element.idLot)) {
                lots.push({
                    idLot: element.idLot,
                    libelleLot: element.libelleLot,
                    value: element.idLot,
                    label: element.libelleLot,
                });
            }
        }
        return lots;
    };

    useEffect(() => {
        if (socket) {
            socket.removeAllListeners();

            socket.on('consommation_addElement', (data) => {
                let elementExisting = consommation.elements.filter(
                    (elem) => elem.idConsommationMateriel == data.idConsommationMateriel,
                );

                let tempArray = [];
                if (elementExisting.length == 1) {
                    for (const elem of consommation.elements) {
                        if (elem.idConsommationMateriel == data.idConsommationMateriel) {
                            tempArray.push(data);
                        } else {
                            tempArray.push(elem);
                        }
                    }
                } else {
                    tempArray = consommation.elements;
                    tempArray.push(data);
                }

                setConsommation({
                    consommation: consommation.consommation,
                    elements: tempArray,
                    lotsImpactes: getListeLotsImpactesFromElements(tempArray),
                });
            });

            socket.on('consommation_updateElement', (data) => {
                let tempArray = [];
                for (const elem of consommation.elements) {
                    if (elem.idConsommationMateriel == data.toUpdate.idConsommationMateriel) {
                        tempArray.push(data.toUpdate);
                    } else {
                        if (data.toDelete != null) {
                            if (elem.idConsommationMateriel != data.toDelete) {
                                tempArray.push(elem);
                            }
                        } else {
                            tempArray.push(elem);
                        }
                    }
                }

                setConsommation({
                    consommation: consommation.consommation,
                    elements: tempArray,
                    lotsImpactes: getListeLotsImpactesFromElements(tempArray),
                });
            });

            socket.on('consommation_deleteElement', (data) => {
                let tempArray = [];
                for (const elem of consommation.elements) {
                    if (elem.idConsommationMateriel != data.idConsommationMateriel) {
                        tempArray.push(elem);
                    }
                }
                setConsommation({
                    consommation: consommation.consommation,
                    elements: tempArray,
                    lotsImpactes: getListeLotsImpactesFromElements(tempArray),
                });
            });

            socket.on('consommation_reloadPage', () => {
                location.reload();
            });
        }
    }, [socket, consommation]);

    if (isLoading) {
        return <LoaderInfiniteLoop />;
    } else {
        return (
            <>
                <PageHeader
                    preTitle="Espace public"
                    title="Tracer la consommation de matériel"
                    description={
                        dayjs(consommation.consommation.dateConsommation).format('DD/MM/YYYY') +
                        ' ' +
                        consommation.consommation.evenementConsommation +
                        ' géré par ' +
                        consommation.consommation.nomDeclarantConsommation
                    }
                    qrCodeURL={
                        ConfigurationService.config?.urlsite
                            ? ConfigurationService.config.urlsite + '/consoPublic/' + idConsommation
                            : null
                    }
                    className="mb-3"
                />

                {consommation.consommation.reapproEnCours == true ? (
                    <GestionReappro
                        socket={socket}
                        idConsommation={idConsommation}
                        consommation={consommation}
                    />
                ) : consommation.consommation.declarationEnCours == true ? (
                    <Row>
                        <Col md={4}>
                            <AjouterConsommable
                                socket={socket}
                                idConsommation={idConsommation}
                                lotsImpactes={consommation.lotsImpactes}
                            />
                        </Col>
                        <Col md={8}>
                            <AfficherConsommable
                                socket={socket}
                                idConsommation={idConsommation}
                                consommation={consommation}
                            />
                        </Col>
                    </Row>
                ) : (
                    <Alert variant="success">
                        Ce rapport de consommation est maintenant clos,{' '}
                        <Link to="/">revenir à l'accueil.</Link>
                    </Alert>
                )}
            </>
        );
    }
};

export default GererConsommation;
