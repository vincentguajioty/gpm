import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { Alert, Card, Accordion } from 'react-bootstrap';
import PageHeader from 'components/common/PageHeader';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';

import ConfigurationService from 'services/configurationService';

import { Axios } from 'helpers/axios';

import RapportsConsoOneAccordion from './rapportsConso/oneRapportAccordion';

/**
 * Page `/rapportsConso` : rapports de consommation de matériel saisis dans l'espace public
 * (`consommations/getAllConso`), un par accordéon ({@link RapportsConsoOneAccordion}). Messages dédiés si la saisie
 * publique est désactivée, ou si la configuration valide automatiquement toutes les consommations.
 */
const RapportsConso = () => {
    const [readyToDisplay, setReadyToDisplay] = useState(false);
    const [rapports, setRapports] = useState([]);

    const initPage = useCallback(async (estActif = () => true) => {
        try {
            if (ConfigurationService.config['consommation_benevoles'] == true) {
                const getFromDB = await Axios.get('/consommations/getAllConso');
                setRapports(getFromDB.data);
            }
            if (!estActif()) {
                return;
            }

            setReadyToDisplay(true);
        } catch (error) {
            console.log(error);
        }
    }, []);

    const { recharger } = useChargement(initPage);

    return (
        <>
            <PageHeader
                preTitle="Lots opérationnels"
                title="Rapports de consommation de matériel"
                className="mb-3"
            />

            {readyToDisplay ? (
                <>
                    {ConfigurationService.config['consommation_benevoles'] != true ? (
                        <Alert variant="warning">
                            La fonctionnalité de saisie de rapports de consommation est désactivée.
                        </Alert>
                    ) : null}

                    {ConfigurationService.config['consommation_benevoles_auto'] == true ? (
                        <Alert variant="info">
                            La configuration actuelle de l'outil valide automatiquement toutes les
                            consommations saisies sans action de votre part.
                        </Alert>
                    ) : null}

                    {rapports.length == 0 ? (
                        <Alert variant="info">Aucun rapport de consommation à afficher</Alert>
                    ) : (
                        <Card className="mb-3">
                            <Card.Body>
                                <Accordion>
                                    {rapports.map((conso) => {
                                        return (
                                            <RapportsConsoOneAccordion
                                                key={conso.idConsommation}
                                                idConsommation={conso.idConsommation}
                                                recharger={recharger}
                                            />
                                        );
                                    })}
                                </Accordion>
                            </Card.Body>
                        </Card>
                    )}
                </>
            ) : (
                <LoaderInfiniteLoop />
            )}
        </>
    );
};

export default RapportsConso;
