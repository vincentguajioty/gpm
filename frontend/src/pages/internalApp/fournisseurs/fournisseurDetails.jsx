import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { useParams } from 'react-router';
import { Row, Col, Card, Tabs, Tab, Table } from 'react-bootstrap';
import PageHeader from 'components/common/PageHeader';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';

import FournisseurInfosGenerales from './fournisseurInfosGenerales';
import FournisseurInfosAes from './fournisseurInfosAes';

import AesFournisseursService from 'services/aesFournisseursService';

import { Axios } from 'helpers/axios';

import dayjs from 'helpers/dates';
import { nl2br } from 'helpers/nl2br';

/**
 * Page `/fournisseurs/:idFournisseur` : fiche d'un fournisseur — informations générales
 * ({@link FournisseurInfosGenerales}), informations chiffrées ({@link FournisseurInfosAes}), produits du catalogue
 * qu'il fournit et commandes passées auprès de lui.
 */
const FournisseurDetails = () => {
    let { idFournisseur } = useParams();

    const [readyToDisplay, setReadyToDisplay] = useState(false);
    const [fournisseur, setFournisseur] = useState([]);

    const initPage = useCallback(
        async (estActif = () => true) => {
            try {
                const getData = await Axios.post('/fournisseurs/getOneFournisseur', {
                    idFournisseur: idFournisseur,
                    aesToken: AesFournisseursService.aesToken || null,
                });
                if (!estActif()) {
                    return;
                }
                setFournisseur(getData.data[0]);
                setReadyToDisplay(true);
            } catch (error) {
                console.log(error);
            }
        },
        [idFournisseur],
    );

    useChargement(initPage);
    // Rechargement complet de la page après un enregistrement (comportement d'origine)
    const rechargerPage = () => location.reload();

    if (readyToDisplay) {
        return (
            <>
                <PageHeader
                    preTitle="Fiche fournisseur"
                    title={fournisseur.nomFournisseur}
                    className="mb-3"
                />

                <Row>
                    <Col md={4}>
                        <FournisseurInfosGenerales
                            fournisseur={fournisseur}
                            recharger={rechargerPage}
                        />
                        <FournisseurInfosAes
                            fournisseur={fournisseur}
                            recharger={rechargerPage}
                        />
                    </Col>
                    <Col md={8}>
                        <Card>
                            <Tabs
                                defaultActiveKey="produits"
                                id="uncontrolled-tab-example"
                            >
                                <Tab
                                    eventKey="produits"
                                    title="Produits référencés"
                                    className="border-bottom border-x p-3"
                                >
                                    <Table
                                        size="sm"
                                        responsive
                                    >
                                        <thead>
                                            <tr>
                                                <th>Libellé</th>
                                                <th>Catégorie</th>
                                                <th>Commentaires</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {fournisseur.catalogue.map((item) => {
                                                return (
                                                    <tr key={item.idMaterielCatalogue}>
                                                        <td>{item.libelleMateriel}</td>
                                                        <td>{item.libelleCategorie}</td>
                                                        <td>{nl2br(item.commentairesMateriel)}</td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </Table>
                                </Tab>
                                <Tab
                                    eventKey="commandes"
                                    title="Commandes"
                                    className="border-bottom border-x p-3"
                                >
                                    <Table>
                                        <thead>
                                            <tr>
                                                <th>Date de création</th>
                                                <th>Nom</th>
                                                <th>Etat</th>
                                                <th>Référence fournisseur</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {fournisseur.commandes.map((item) => {
                                                return (
                                                    <tr key={item.idCommande}>
                                                        <td>
                                                            {dayjs(item.dateCreation).format(
                                                                'DD/MM/YYYY',
                                                            )}
                                                        </td>
                                                        <td>{item.nomCommande}</td>
                                                        <td>{item.libelleEtat}</td>
                                                        <td>{item.numCommandeFournisseur}</td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </Table>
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

export default FournisseurDetails;
