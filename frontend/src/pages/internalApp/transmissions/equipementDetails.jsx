import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { useParams } from 'react-router';
import { Row, Col } from 'react-bootstrap';
import PageHeader from 'components/common/PageHeader';
import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';

import { Axios } from 'helpers/axios';

import EquipementVhfProprietes from './equipementProprietes';
import EquipementVhfAccessoires from './equipementAccessoires';
import EquipementVhfPJ from './equipementPJ';

/**
 * Page `/vhfEquipements/:idVhfEquipement` : fiche d'un équipement radio (`vhf/getOneEquipement`) — propriétés
 * ({@link EquipementVhfProprietes}), accessoires ({@link EquipementVhfAccessoires}) et pièces jointes
 * ({@link EquipementVhfPJ}).
 */
const EquipementVhfDetails = () => {
    let { idVhfEquipement } = useParams();

    const [readyToDisplay, setReadyToDisplay] = useState(false);
    const [equipement, setEquipement] = useState([]);

    const initPage = useCallback(
        async (estActif = () => true) => {
            try {
                const getData = await Axios.post('/vhf/getOneEquipement', {
                    idVhfEquipement: idVhfEquipement,
                });
                if (!estActif()) {
                    return;
                }
                setEquipement(getData.data[0]);
                setReadyToDisplay(true);
            } catch (error) {
                console.log(error);
            }
        },
        [idVhfEquipement],
    );

    const { recharger } = useChargement(initPage);

    if (readyToDisplay) {
        return (
            <>
                <PageHeader
                    preTitle="Transmissions"
                    title={equipement.vhfIndicatif}
                    className="mb-3"
                />

                <Row>
                    <Col md={4}>
                        <EquipementVhfProprietes
                            equipement={equipement}
                            recharger={recharger}
                        />
                    </Col>
                    <Col md={8}>
                        <EquipementVhfAccessoires
                            equipement={equipement}
                            recharger={recharger}
                        />
                        <EquipementVhfPJ
                            equipement={equipement}
                            recharger={recharger}
                        />
                    </Col>
                </Row>
            </>
        );
    } else {
        return <LoaderInfiniteLoop />;
    }
};

export default EquipementVhfDetails;
