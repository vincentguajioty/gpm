import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { useParams } from 'react-router';
import { Row, Col, Card } from 'react-bootstrap';
import PageHeader from 'components/common/PageHeader';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';

import { Axios } from 'helpers/axios';

import OneCentreTabs from './oneCentreTabs';
import OneCentreCards from './oneCentreCards';

/**
 * Page `/couts/:idCentreDeCout` : fiche d'un centre de coûts (`centresCouts/getOneCentre`) — synthèse du budget
 * ({@link OneCentreCards}) et onglets ({@link OneCentreTabs}).
 */
const OneCentre = () => {
    let { idCentreDeCout } = useParams();
    const [centre, setCentre] = useState([]);
    const [pageReady, setPageReady] = useState(false);

    const initPage = useCallback(
        async (estActif = () => true) => {
            try {
                let getCentre = await Axios.post('/centresCouts/getOneCentre', {
                    idCentreDeCout: idCentreDeCout,
                });
                if (!estActif()) {
                    return;
                }
                setCentre(getCentre.data);
                setPageReady(true);
            } catch (error) {
                console.log(error);
            }
        },
        [idCentreDeCout],
    );

    const { recharger } = useChargement(initPage);

    return pageReady ? (
        <>
            <PageHeader
                preTitle="Centres de couts"
                title={centre.centreDetails.libelleCentreDecout}
                description={
                    centre.centreDetails.statutOuverture +
                    ' | Solde: ' +
                    centre.centreDetails.soldeActuel +
                    ' €'
                }
                className="mb-3"
            />

            <Row>
                <Col md={3}>
                    <OneCentreCards
                        idCentreDeCout={idCentreDeCout}
                        centre={centre}
                        recharger={recharger}
                    />
                </Col>
                <Col md={9}>
                    <Card>
                        <OneCentreTabs
                            idCentreDeCout={idCentreDeCout}
                            centre={centre}
                            recharger={recharger}
                        />
                    </Card>
                </Col>
            </Row>
        </>
    ) : (
        <LoaderInfiniteLoop />
    );
};

export default OneCentre;
