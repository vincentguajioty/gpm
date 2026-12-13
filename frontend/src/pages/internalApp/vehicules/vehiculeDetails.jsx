import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { useParams } from 'react-router';
import { Row, Col, Card, Tabs, Tab } from 'react-bootstrap';
import PageHeader from 'components/common/PageHeader';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';

import HabilitationService from 'services/habilitationsService';
import { Axios } from 'helpers/axios';

import VehiculeProprietes from './vehiculeDetails/vehiculeProprietes';
import VehiculeDesinfections from './vehiculeDetails/vehiculeDesinfections';
import VehiculeMaintenancesRegulieres from './vehiculeDetails/vehiculeMntRegulieres';
import VehiculeMaintenancesPonctuelles from './vehiculeDetails/vehiculeMntPonctuelles';
import VehiculeRelevesKM from './vehiculeDetails/vehiculeRelevesKM';

import AlertesBenevolesVehiculesTable from './alertesBenevolesTable';

/**
 * Page `/vehicules/:idVehicule` : fiche d'un véhicule (`vehicules/getOneVehicule`) — propriétés
 * ({@link VehiculeProprietes}), maintenances ponctuelles et régulières, désinfections, relevés kilométriques et alertes
 * des bénévoles.
 */
const VehiculeDetails = () => {
    let { idVehicule } = useParams();
    const [readyToDisplay, setReadyToDisplay] = useState(false);

    const [vehicule, setVehicule] = useState([]);
    const initPage = useCallback(
        async (estActif = () => true) => {
            try {
                const getData = await Axios.post('/vehicules/getOneVehicule', {
                    idVehicule: idVehicule,
                });
                if (!estActif()) {
                    return;
                }
                setVehicule(getData.data[0]);
                setReadyToDisplay(true);
            } catch (error) {
                console.log(error);
            }
        },
        [idVehicule],
    );
    const { recharger } = useChargement(initPage);

    if (readyToDisplay) {
        return (
            <>
                <PageHeader
                    preTitle="Véhicules"
                    title={vehicule.libelleVehicule}
                    className="mb-3"
                />

                <Row>
                    <Col md={4}>
                        <VehiculeProprietes
                            vehicule={vehicule}
                            recharger={recharger}
                        />
                    </Col>
                    <Col md={8}>
                        <Card>
                            <Tabs
                                defaultActiveKey="mntPonct"
                                transition={true}
                            >
                                <Tab
                                    eventKey="mntPonct"
                                    title="Maintenance ponctuelle"
                                    className="border-bottom border-x p-3"
                                >
                                    <VehiculeMaintenancesPonctuelles
                                        idVehicule={idVehicule}
                                        recharger={recharger}
                                        maintenancesPonctuelles={vehicule.maintenancesPonctuelles}
                                    />
                                </Tab>
                                {HabilitationService.habilitations.vehiculeHealth_lecture ? (
                                    <Tab
                                        eventKey="mntReg"
                                        title="Maintenance régulière"
                                        className="border-bottom border-x p-3"
                                    >
                                        <VehiculeMaintenancesRegulieres
                                            idVehicule={idVehicule}
                                            vehiculeNotification={vehicule.notifiationEnabled}
                                            recharger={recharger}
                                            maintenancesRegulieres={vehicule.maintenancesRegulieres}
                                            maintenancesRegulieresAlertes={
                                                vehicule.maintenancesRegulieresAlertes
                                            }
                                        />
                                    </Tab>
                                ) : null}
                                {HabilitationService.habilitations.desinfections_lecture ? (
                                    <Tab
                                        eventKey="desinf"
                                        title="Désinfections"
                                        className="border-bottom border-x p-3"
                                    >
                                        <VehiculeDesinfections
                                            idVehicule={idVehicule}
                                            vehiculeNotification={vehicule.notifiationEnabled}
                                            recharger={recharger}
                                            desinfections={vehicule.desinfections}
                                            desinfectionsAlertes={vehicule.desinfectionsAlertes}
                                        />
                                    </Tab>
                                ) : null}
                                <Tab
                                    eventKey="km"
                                    title="Relevés Kilométriques"
                                    className="border-bottom border-x p-3"
                                >
                                    <VehiculeRelevesKM
                                        idVehicule={idVehicule}
                                        recharger={recharger}
                                        relevesKM={vehicule.relevesKM}
                                    />
                                </Tab>
                                {HabilitationService.habilitations
                                    .alertesBenevolesVehicules_lecture ? (
                                    <Tab
                                        eventKey="alertes"
                                        title="Alertes de bénévoles"
                                        className="border-bottom border-x p-3"
                                    >
                                        <AlertesBenevolesVehiculesTable
                                            idVehicule={idVehicule}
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

export default VehiculeDetails;
