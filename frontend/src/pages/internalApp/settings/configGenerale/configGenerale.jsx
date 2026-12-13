import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import PageHeader from 'components/common/PageHeader';
import { Card, Tabs, Tab } from 'react-bootstrap';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';

import ConfigGeneraleTabAES from './tabAes';
import ConfigGeneraleTabAlertes from './tabAlertes';
import ConfigGeneraleTabCNIL from './tabCnil';
import ConfigGeneraleTabGeneral from './tabGeneral';
import ConfigGeneraleTabNotifs from './tabNotif';
import ConfigGeneraleTabReglesCmd from './tabReglesCmd';

import { Axios } from 'helpers/axios';

/**
 * Page `/settingsGeneraux` (paramétrage technique) : configuration générale (`settingsTechniques/getConfigForAdmin`)
 * en onglets — générale, CNIL, chiffrement AES, notifications des commandes, règles métier des commandes,
 * fonctionnalités ouvertes aux bénévoles.
 */
const ConfigGenerale = () => {
    const [readyToDisplay, setReadyToDisplay] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const [config, setConfig] = useState([]);

    const initPage = useCallback(async (estActif = () => true) => {
        try {
            const getConfig = await Axios.get('/settingsTechniques/getConfigForAdmin');
            if (!estActif()) {
                return;
            }
            setConfig(getConfig.data);

            setReadyToDisplay(true);
            setIsLoading(false);
        } catch (error) {
            console.log(error);
        }
    }, []);

    useChargement(initPage);
    // Rechargement complet de la page après un enregistrement (comportement d'origine)
    const rechargerPage = () => location.reload();

    return (
        <>
            <PageHeader
                preTitle="Attention - Zone de paramétrage"
                title="Paramétrage technique"
                className="mb-3"
            />

            {readyToDisplay ? (
                <>
                    <Card>
                        <Tabs
                            defaultActiveKey="general"
                            id="uncontrolled-tab-example"
                        >
                            <Tab
                                eventKey="general"
                                title="Générale"
                                className="border-bottom border-x p-3"
                            >
                                <ConfigGeneraleTabGeneral
                                    config={config.general}
                                    recharger={rechargerPage}
                                    isLoading={isLoading}
                                    setIsLoading={setIsLoading}
                                />
                            </Tab>
                            <Tab
                                eventKey="cnil"
                                title="CNIL"
                                className="border-bottom border-x p-3"
                            >
                                <ConfigGeneraleTabCNIL
                                    config={config.cnil}
                                    recharger={rechargerPage}
                                    isLoading={isLoading}
                                    setIsLoading={setIsLoading}
                                />
                            </Tab>
                            <Tab
                                eventKey="aes"
                                title="Cryptage AES"
                                className="border-bottom border-x p-3"
                            >
                                <ConfigGeneraleTabAES
                                    config={config.aes}
                                    recharger={rechargerPage}
                                    isLoading={isLoading}
                                    setIsLoading={setIsLoading}
                                />
                            </Tab>
                            <Tab
                                eventKey="notifcmd"
                                title="Notifications des commandes"
                                className="border-bottom border-x p-3"
                            >
                                <ConfigGeneraleTabNotifs
                                    config={config.notifcmd}
                                    recharger={rechargerPage}
                                    isLoading={isLoading}
                                    setIsLoading={setIsLoading}
                                />
                            </Tab>
                            <Tab
                                eventKey="reglesCmd"
                                title="Règles métier des commandes"
                                className="border-bottom border-x p-3"
                            >
                                <ConfigGeneraleTabReglesCmd
                                    reglesCmd={config.reglesCmd}
                                    recharger={rechargerPage}
                                    isLoading={isLoading}
                                    setIsLoading={setIsLoading}
                                />
                            </Tab>
                            <Tab
                                eventKey="alertesbenevoles"
                                title="Fonctionnalités bénévoles"
                                className="border-bottom border-x p-3"
                            >
                                <ConfigGeneraleTabAlertes
                                    config={config.alertesbenevoles}
                                    recharger={rechargerPage}
                                    isLoading={isLoading}
                                    setIsLoading={setIsLoading}
                                />
                            </Tab>
                        </Tabs>
                    </Card>
                </>
            ) : (
                <LoaderInfiniteLoop />
            )}
        </>
    );
};

export default ConfigGenerale;
