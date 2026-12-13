import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { Card, Row, Col, Accordion } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import FalconComponentCard from 'components/common/FalconComponentCard';
import ActionButton from 'components/common/ActionButton';
import PageHeader from 'components/common/PageHeader';
import useGrandEcran from 'hooks/useGrandEcran';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';

import { Axios } from 'helpers/axios';
import CentresDeCoutsFilter from './centresDeCoutsFilter';
import CentresDeCoutsTable from './centresDeCoutsTable';

/**
 * Page `/couts` : centres de coûts (`centresCouts/getCentres`), filtrés par état (ouvert, futur, clos ;
 * {@link CentresDeCoutsFilter}) et listés dans {@link CentresDeCoutsTable}.
 */
const CentresDeCouts = () => {
    const grandEcran = useGrandEcran();
    const [pageReady, setPageReady] = useState(false);
    const [centresArray, setCentresArray] = useState([]);
    const [centresArrayFiltered, setCentresArrayFiltered] = useState([]);

    const initPage = useCallback(async (estActif = () => true) => {
        try {
            const getCentres = await Axios.get('/centresCouts/getCentres');
            if (!estActif()) {
                return;
            }
            setCentresArray(getCentres.data);

            setPageReady(true);
        } catch (error) {
            console.log(error);
        }
    }, []);

    useChargement(initPage);

    return (
        <>
            <PageHeader
                title="Centes de couts"
                className="mb-3"
            />

            {pageReady ? (
                <Row>
                    <Col md={3}>
                        {grandEcran ? (
                            <FalconComponentCard
                                noGuttersBottom
                                className="mb-3"
                            >
                                <FalconComponentCard.Body
                                    scope={{ ActionButton }}
                                    noLight
                                >
                                    <CentresDeCoutsFilter
                                        centresArray={centresArray}
                                        setCentresArrayFiltered={setCentresArrayFiltered}
                                    />
                                </FalconComponentCard.Body>
                            </FalconComponentCard>
                        ) : (
                            <Card className="mb-3">
                                <Accordion className="mb-3">
                                    <Accordion.Item
                                        eventKey="filtres"
                                        flush="true"
                                    >
                                        <Accordion.Header>
                                            <FontAwesomeIcon icon="filter" /> Filtres
                                        </Accordion.Header>
                                        <Accordion.Body>
                                            <CentresDeCoutsFilter
                                                centresArray={centresArray}
                                                setCentresArrayFiltered={setCentresArrayFiltered}
                                            />
                                        </Accordion.Body>
                                    </Accordion.Item>
                                </Accordion>
                            </Card>
                        )}
                    </Col>
                    <Col md={9}>
                        <FalconComponentCard
                            noGuttersBottom
                            className="mb-3"
                        >
                            <FalconComponentCard.Body
                                scope={{ ActionButton }}
                                noLight
                            >
                                <CentresDeCoutsTable centresArrayFiltered={centresArrayFiltered} />
                            </FalconComponentCard.Body>
                        </FalconComponentCard>
                    </Col>
                </Row>
            ) : (
                <LoaderInfiniteLoop />
            )}
        </>
    );
};

export default CentresDeCouts;
