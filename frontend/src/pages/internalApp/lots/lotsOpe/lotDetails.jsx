import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { useParams } from 'react-router';
import { Row, Col, Card, Tabs, Tab, Alert } from 'react-bootstrap';
import PageHeader from 'components/common/PageHeader';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';

import HabilitationService from 'services/habilitationsService';
import { Axios } from 'helpers/axios';

import LotProprietes from './lotProprietes';
import LotSacs from './lotSacs';
import LotConformiteReferentiel from './lotConfRef';
import AlertesBenevolesLotsTable from '../alertesBenevolesTable';
import LotInventairesTable from './lotInventairesTable';

/**
 * Page `/lots/:idLot` : fiche d'un lot (`lots/getOneLot`) — propriétés ({@link LotProprietes}), sacs et
 * emplacements ({@link LotSacs}), conformité au référentiel ({@link LotConformiteReferentiel}), inventaires
 * ({@link LotInventairesTable}) et alertes des bénévoles. Bandeaux d'avertissement pendant un inventaire (lot non
 * modifiable) ou un rapport de consommation en cours.
 */
const LotDetails = () => {
    let { idLot } = useParams();
    const [readyToDisplay, setReadyToDisplay] = useState(false);

    const [lot, setLot] = useState([]);
    const initPage = useCallback(
        async (estActif = () => true) => {
            try {
                const getData = await Axios.post('/lots/getOneLot', {
                    idLot: idLot,
                });
                if (!estActif()) {
                    return;
                }
                setLot(getData.data);
                setReadyToDisplay(true);
            } catch (error) {
                console.log(error);
            }
        },
        [idLot],
    );
    const { recharger } = useChargement(initPage);

    if (readyToDisplay) {
        return (
            <>
                <PageHeader
                    preTitle="Lots opérationnels"
                    title={lot.lot.libelleLot}
                    className="mb-3"
                />

                {lot.lot.inventaireEnCours == true ? (
                    <Alert variant="warning">
                        Inventaire en cours sur ce lot. Toute modification du lot est donc
                        impossible.
                    </Alert>
                ) : null}

                {lot.lot.consoEnCours == true ? (
                    <Alert variant="warning">
                        Ce lot semble être utilisé, un rapport de consommation est en cours. Il
                        n'est pas recommandé d'apporter des modifications au lot pour le moment.
                    </Alert>
                ) : null}

                <Row>
                    <Col md={4}>
                        <LotProprietes
                            lot={lot}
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
                                    title="Sacs"
                                    className="border-bottom border-x p-3"
                                >
                                    <LotSacs
                                        idLot={idLot}
                                        idTypeLot={lot.lot.idTypeLot}
                                        sacs={lot.sacs}
                                        qttMateriel={
                                            Number(lot.lot.materielsOK) +
                                            Number(lot.lot.materielsLimites) +
                                            Number(lot.lot.materielsAlerte)
                                        }
                                        inventaireEnCours={lot.lot.inventaireEnCours}
                                        recharger={recharger}
                                    />
                                </Tab>
                                {lot.lot.idTypeLot > 0 ? (
                                    <Tab
                                        eventKey="ref"
                                        title="Référentiel"
                                        className="border-bottom border-x p-3"
                                    >
                                        <LotConformiteReferentiel analyseRef={lot.analyseRef} />
                                    </Tab>
                                ) : null}
                                <Tab
                                    eventKey="inventaire"
                                    title="Inventaires"
                                    className="border-bottom border-x p-3"
                                >
                                    <LotInventairesTable
                                        idLot={idLot}
                                        inventaireEnCours={lot.lot.inventaireEnCours}
                                        inventaires={lot.inventaires}
                                        recharger={recharger}
                                    />
                                </Tab>
                                {HabilitationService.habilitations.alertesBenevolesLots_lecture ? (
                                    <Tab
                                        eventKey="alertes"
                                        title="Alertes de bénévoles"
                                        className="border-bottom border-x p-3"
                                    >
                                        <AlertesBenevolesLotsTable
                                            idLot={idLot}
                                            recharger={recharger}
                                        />
                                    </Tab>
                                ) : null}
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

export default LotDetails;
