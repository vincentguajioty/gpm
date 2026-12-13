import { useState, Fragment, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { Row, Col, Card, Table } from 'react-bootstrap';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';
import PageHeader from 'components/common/PageHeader';
import SoftBadge from 'components/common/SoftBadge';
import dayjs from 'helpers/dates';

import VehiculeMaintenancesRegulieresForm from './vehiculeDetails/vehiculeMntRegulieresForm';
import Calendar from '../home/calendrierGeneral';

import { Axios } from 'helpers/axios';

/**
 * Page `/vehiculesMaintenances` (tableau de bord des maintenances régulières) : pour chaque véhicule et type de
 * maintenance, dernière et prochaine échéance, ajout direct d'une maintenance
 * ({@link VehiculeMaintenancesRegulieresForm}) et calendrier des trois derniers mois.
 */
const SuiviMaintenances = () => {
    const [readyToDisplay, setReadyToDisplay] = useState(false);
    const [versionDonnees, setVersionDonnees] = useState(0);
    const [tableauMaintenances, setTableauMaintenances] = useState([]);

    const initPage = useCallback(async (estActif = () => true) => {
        try {
            const getData = await Axios.get('/vehicules/getMaintenancesRegulieresDashoard');
            if (!estActif()) {
                return;
            }
            setTableauMaintenances(getData.data);
            setReadyToDisplay(true);
        } catch (error) {
            console.log(error);
        }
    }, []);

    const { recharger } = useChargement(initPage);
    const rechargerPage = () => {
        setVersionDonnees((v) => v + 1);
        recharger();
    };

    return (
        <>
            <PageHeader
                preTitle="Véhicules"
                title="Tableau de bord des maintenances régulières"
                className="mb-3"
            />

            <Row>
                <Col md={12}>
                    <Card className="mb-3">
                        <Card.Body>
                            {readyToDisplay ? (
                                <Table
                                    size="sm"
                                    responsive
                                >
                                    <thead>
                                        <tr>
                                            <td>Véhicule</td>
                                            {tableauMaintenances.maintenances.map((colonne) => {
                                                return (
                                                    <td key={colonne.idHealthType}>
                                                        {colonne.libelleHealthType}
                                                    </td>
                                                );
                                            })}
                                            <td></td>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {tableauMaintenances.vehicules.map((vehicule) => {
                                            return (
                                                <tr key={vehicule.idVehicule}>
                                                    <td>{vehicule.libelleVehicule}</td>
                                                    {tableauMaintenances.maintenances.map(
                                                        (colonne) => {
                                                            let mntUnitaire =
                                                                vehicule.mntDashboard.filter(
                                                                    (mnt) =>
                                                                        mnt.idHealthType ==
                                                                        colonne.idHealthType,
                                                                );

                                                            if (mntUnitaire.length == 1) {
                                                                mntUnitaire = mntUnitaire[0];

                                                                let derniereMntLabel = 'Aucune';
                                                                let prochaineMntLabel = 'Aucune';
                                                                let derniereMntColor = 'secondary';

                                                                if (
                                                                    mntUnitaire.dateHealth != null
                                                                ) {
                                                                    derniereMntLabel =
                                                                        mntUnitaire.dateHealth;
                                                                }
                                                                if (mntUnitaire.alerte != null) {
                                                                    if (
                                                                        mntUnitaire.dateHealth ==
                                                                        null
                                                                    ) {
                                                                        derniereMntColor = 'danger';
                                                                        prochaineMntLabel =
                                                                            'Au plus vite';
                                                                    } else {
                                                                        if (
                                                                            new Date(
                                                                                mntUnitaire.nextMaintenance,
                                                                            ) > new Date()
                                                                        ) {
                                                                            derniereMntColor =
                                                                                'success';
                                                                            prochaineMntLabel =
                                                                                mntUnitaire.nextMaintenance;
                                                                        } else {
                                                                            derniereMntColor =
                                                                                'warning';
                                                                            prochaineMntLabel =
                                                                                'Au plus vite';
                                                                        }
                                                                    }
                                                                }

                                                                return (
                                                                    <td key={colonne.idHealthType}>
                                                                        <SoftBadge
                                                                            bg={derniereMntColor}
                                                                            className="me-1"
                                                                        >
                                                                            Dernièrement:{' '}
                                                                            {derniereMntLabel}
                                                                        </SoftBadge>
                                                                        <br />
                                                                        {prochaineMntLabel !=
                                                                        'Aucune' ? (
                                                                            <SoftBadge
                                                                                bg={
                                                                                    derniereMntColor
                                                                                }
                                                                                className="me-1"
                                                                            >
                                                                                Prochaine:{' '}
                                                                                {prochaineMntLabel}
                                                                            </SoftBadge>
                                                                        ) : null}
                                                                    </td>
                                                                );
                                                            } else {
                                                                return (
                                                                    <td key={colonne.idHealthType}>
                                                                        ERREUR
                                                                    </td>
                                                                );
                                                            }
                                                        },
                                                    )}
                                                    <td>
                                                        <VehiculeMaintenancesRegulieresForm
                                                            idVehicule={vehicule.idVehicule}
                                                            idVehiculeHealth={0}
                                                            maintenancesRegulieresAlertes={
                                                                vehicule.maintenancesRegulieresAlertes
                                                            }
                                                            recharger={rechargerPage}
                                                            buttonSize="small"
                                                        />
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </Table>
                            ) : (
                                <LoaderInfiniteLoop />
                            )}
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={8}>
                    <Calendar
                        className="mb-3"
                        key={versionDonnees}
                        vehiculesMntPonctuelles={true}
                        vehiculesMntRegPassees={true}
                        vehiculesMntRegFutures={true}
                    />
                </Col>
                <Col md={4}>
                    <Card className="mb-3">
                        <Card.Header>Historiques des trois derniers mois</Card.Header>
                        <Card.Body>
                            {readyToDisplay ? (
                                <Table
                                    size="sm"
                                    responsive
                                >
                                    <thead>
                                        <tr>
                                            <td>Date</td>
                                            <td>Véhicule</td>
                                            <td>Taches</td>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {tableauMaintenances.lastThreeMonths.map((item) => {
                                            return (
                                                <tr key={item.idVehiculeHealth}>
                                                    <td>
                                                        {dayjs(item.dateHealth).format(
                                                            'DD/MM/YYYY',
                                                        )}
                                                    </td>
                                                    <td>{item.libelleVehicule}</td>
                                                    <td>
                                                        {item.details.map((tache) => {
                                                            return (
                                                                <Fragment
                                                                    key={tache.libelleHealthType}
                                                                >
                                                                    {tache.libelleHealthType}
                                                                    <br />
                                                                </Fragment>
                                                            );
                                                        })}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </Table>
                            ) : (
                                <LoaderInfiniteLoop />
                            )}
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </>
    );
};

export default SuiviMaintenances;
