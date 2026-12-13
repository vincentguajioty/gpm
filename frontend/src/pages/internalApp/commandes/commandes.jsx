import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { Card, Row, Col, Accordion } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import FalconComponentCard from 'components/common/FalconComponentCard';
import ActionButton from 'components/common/ActionButton';
import PageHeader from 'components/common/PageHeader';
import useGrandEcran from 'hooks/useGrandEcran';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';

import CommandesTable from './commandesTable';
import CommandesFilter from './commandesFilter';

import { Axios } from 'helpers/axios';

/**
 * Page `/commandes` : commandes (`commandes/getCommandes`), filtrées par état ({@link CommandesFilter}) et listées
 * dans {@link CommandesTable}.
 */
const Commandes = () => {
    const grandEcran = useGrandEcran();
    const [pageReady, setPageReady] = useState(false);
    const [commandesArray, setCommandesArray] = useState([]);
    const [commandesArrayFiltered, setCommandesArrayFiltered] = useState([]);

    const initPage = useCallback(async (estActif = () => true) => {
        try {
            const getCommandes = await Axios.get('/commandes/getCommandes');
            if (!estActif()) {
                return;
            }
            setCommandesArray(getCommandes.data);

            setPageReady(true);
        } catch (error) {
            console.log(error);
        }
    }, []);

    useChargement(initPage);

    return (
        <>
            <PageHeader
                title="Commandes"
                className="mb-3"
            />

            {pageReady ? (
                <Row>
                    <Col md={2}>
                        {grandEcran ? (
                            <FalconComponentCard
                                noGuttersBottom
                                className="mb-3"
                            >
                                <FalconComponentCard.Body
                                    scope={{ ActionButton }}
                                    noLight
                                >
                                    <CommandesFilter
                                        commandesArray={commandesArray}
                                        setCommandesArrayFiltered={setCommandesArrayFiltered}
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
                                            <CommandesFilter
                                                commandesArray={commandesArray}
                                                setCommandesArrayFiltered={
                                                    setCommandesArrayFiltered
                                                }
                                            />
                                        </Accordion.Body>
                                    </Accordion.Item>
                                </Accordion>
                            </Card>
                        )}
                    </Col>
                    <Col md={10}>
                        <FalconComponentCard
                            noGuttersBottom
                            className="mb-3"
                        >
                            <FalconComponentCard.Body
                                scope={{ ActionButton }}
                                noLight
                            >
                                <CommandesTable commandesArrayFiltered={commandesArrayFiltered} />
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

export default Commandes;
