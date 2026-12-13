import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { useParams } from 'react-router';
import { Row, Col } from 'react-bootstrap';
import FalconComponentCard from 'components/common/FalconComponentCard';
import ActionButton from 'components/common/ActionButton';
import PageHeader from 'components/common/PageHeader';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';

import { Axios } from 'helpers/axios';

import OneCommandeTabs from './oneCommandeTabs';
import OneCommandeTimeLine from './oneCommandeTimeLine';

/**
 * Page `/commandes/:idCommande` : fiche d'une commande (`commandes/getOneCommande`) — étapes
 * ({@link OneCommandeTabs}) et historique avec notes ({@link OneCommandeTimeLine}).
 */
const OneCommande = () => {
    let { idCommande } = useParams();
    const [commande, setCommande] = useState([]);
    const [pageReady, setPageReady] = useState(false);

    const initPage = useCallback(
        async (estActif = () => true) => {
            try {
                let getCommande = await Axios.post('/commandes/getOneCommande', {
                    idCommande: idCommande,
                });
                if (!estActif()) {
                    return;
                }
                setCommande(getCommande.data);
                setPageReady(true);
            } catch (error) {
                console.log(error);
            }
        },
        [idCommande],
    );

    const { recharger } = useChargement(initPage);

    return pageReady ? (
        <>
            <PageHeader
                preTitle="Commandes"
                title={commande.detailsCommande.nomCommande}
                description={
                    commande.detailsCommande.libelleEtat +
                    ' | ' +
                    (commande.detailsCommande.idFournisseur
                        ? commande.detailsCommande.nomFournisseur
                        : 'Fournisseur à définir') +
                    ' | Montant ' +
                    commande.detailsCommande.montantTotal +
                    ' €'
                }
                className="mb-3"
            />

            <Row>
                <Col md={10}>
                    <FalconComponentCard
                        noGuttersBottom
                        className="mb-3"
                    >
                        <FalconComponentCard.Body
                            scope={{ ActionButton }}
                            noLight
                        >
                            <OneCommandeTabs
                                idCommande={idCommande}
                                commande={commande}
                                recharger={recharger}
                            />
                        </FalconComponentCard.Body>
                    </FalconComponentCard>
                </Col>
                <Col md={2}>
                    <FalconComponentCard
                        noGuttersBottom
                        className="mb-3"
                    >
                        <FalconComponentCard.Body
                            scope={{ ActionButton }}
                            noLight
                        >
                            <OneCommandeTimeLine
                                idCommande={idCommande}
                                commande={commande}
                                recharger={recharger}
                            />
                        </FalconComponentCard.Body>
                    </FalconComponentCard>
                </Col>
            </Row>
        </>
    ) : (
        <LoaderInfiniteLoop />
    );
};

export default OneCommande;
