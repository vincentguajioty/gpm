import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { useParams } from 'react-router';
import { Row, Col, Card, Tabs, Tab, Alert } from 'react-bootstrap';
import PageHeader from 'components/common/PageHeader';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';

import { Axios } from 'helpers/axios';

import ConteneurProprietes from './conteneurProprietes';
import ConteneurInventairesTable from './conteneurInventairesTable';
import ReservesMaterielsTable from '../materiels/materielsTable';

/**
 * Page `/reservesConteneurs/:idConteneur` : fiche d'un conteneur de réserve (`reserves/getOneConteneur`) —
 * propriétés ({@link ConteneurProprietes}), matériels ({@link ReservesMaterielsTable}) et inventaires
 * ({@link ConteneurInventairesTable}). Bandeau pendant un inventaire (conteneur non modifiable).
 */
const ConteneurDetails = () => {
    let { idConteneur } = useParams();
    const [readyToDisplay, setReadyToDisplay] = useState(false);

    const [conteneur, setConteneur] = useState([]);
    const initPage = useCallback(
        async (estActif = () => true) => {
            try {
                const getData = await Axios.post('/reserves/getOneConteneur', {
                    idConteneur: idConteneur,
                });
                if (!estActif()) {
                    return;
                }
                setConteneur(getData.data);
                setReadyToDisplay(true);
            } catch (error) {
                console.log(error);
            }
        },
        [idConteneur],
    );
    const { recharger } = useChargement(initPage);

    if (readyToDisplay) {
        return (
            <>
                <PageHeader
                    preTitle="Réserves"
                    title={conteneur.conteneur.libelleConteneur}
                    className="mb-3"
                />

                {conteneur.conteneur.inventaireEnCours == true ? (
                    <Alert variant="warning">
                        Inventaire en cours sur ce conteneur. Toute modification du conteneur est
                        donc impossible.
                    </Alert>
                ) : null}

                <Row>
                    <Col md={4}>
                        <ConteneurProprietes
                            conteneur={conteneur}
                            recharger={recharger}
                        />
                    </Col>
                    <Col md={8}>
                        <Card>
                            <Tabs
                                defaultActiveKey="contenu"
                                transition={true}
                            >
                                <Tab
                                    eventKey="contenu"
                                    title="Matériels"
                                    className="border-bottom border-x p-3"
                                >
                                    <ReservesMaterielsTable filterIdConteneur={idConteneur} />
                                </Tab>

                                <Tab
                                    eventKey="inventaire"
                                    title="Inventaires"
                                    className="border-bottom border-x p-3"
                                >
                                    <ConteneurInventairesTable
                                        idConteneur={idConteneur}
                                        inventaireEnCours={conteneur.conteneur.inventaireEnCours}
                                        inventaires={conteneur.inventaires}
                                        recharger={recharger}
                                    />
                                </Tab>
                            </Tabs>
                        </Card>
                    </Col>
                </Row>
            </>
        );
    } else {
        return <LoaderInfiniteLoop />;
    }
};

export default ConteneurDetails;
