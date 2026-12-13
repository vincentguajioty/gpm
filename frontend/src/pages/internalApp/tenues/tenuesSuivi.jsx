import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { Row, Col } from 'react-bootstrap';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';
import PageHeader from 'components/common/PageHeader';
import WidgetSectionTitle from 'components/widgets/WidgetSectionTitle';

import { Axios } from 'helpers/axios';

import AffectationsAvecDates from './affectations/affectationsAvecDates';
import AffectationsAvecDemandeRemplacement from './affectations/affectationsAvecDemandeRemp';
import AffectationsAvecDemandePret from './affectations/affectationsAvecDemandePret';

/**
 * Page `/tenuesSuivi` : suivi des affectations — dates de retour à surveiller ({@link AffectationsAvecDates}), demandes
 * de remplacement ({@link AffectationsAvecDemandeRemplacement}) et de prêt ({@link AffectationsAvecDemandePret}) faites
 * par les bénévoles.
 */
const AffectationsSuivi = () => {
    const [readyToDisplay, setReadyToDisplay] = useState(false);
    const [affectationsRow, setAffectationsRow] = useState([]);

    const initPage = useCallback(async (estActif = () => true) => {
        try {
            let getData = await Axios.get('/tenues/getAffectationsRow');
            if (!estActif()) {
                return;
            }
            setAffectationsRow(getData.data);

            setReadyToDisplay(true);
        } catch (error) {
            console.log(error);
        }
    }, []);

    const { recharger } = useChargement(initPage);

    return (
        <>
            <PageHeader
                preTitle="Gestion des tenues"
                title="Affectation des tenues"
                className="mb-3"
            />

            {readyToDisplay ? (
                <Row>
                    <Col md={4}>
                        <WidgetSectionTitle
                            icon="eye"
                            title="Vigilance"
                            subtitle="Suivi des dates de retours"
                            transform="shrink-2"
                            className="mb-4 mt-3"
                        />

                        <AffectationsAvecDates
                            affectationsFiltered={affectationsRow.filter(
                                (affect) => affect.dateRetour != null,
                            )}
                        />
                    </Col>
                    <Col md={4}>
                        <WidgetSectionTitle
                            icon="exchange-alt"
                            title="Bénévoles"
                            subtitle="Demandes de remplacement"
                            transform="shrink-2"
                            className="mb-4 mt-3"
                        />

                        <AffectationsAvecDemandeRemplacement
                            affectationsFiltered={affectationsRow.filter(
                                (affect) => affect.demandeBenevoleRemplacement == true,
                            )}
                            recharger={recharger}
                        />
                    </Col>
                    <Col md={4}>
                        <WidgetSectionTitle
                            icon="clock"
                            title="Bénévoles"
                            subtitle="Demandes de prêt"
                            transform="shrink-2"
                            className="mb-4 mt-3"
                        />

                        <AffectationsAvecDemandePret
                            affectationsFiltered={affectationsRow.filter(
                                (affect) => affect.demandeBenevolePret == true,
                            )}
                            recharger={recharger}
                        />
                    </Col>
                </Row>
            ) : (
                <LoaderInfiniteLoop />
            )}
        </>
    );
};

export default AffectationsSuivi;
