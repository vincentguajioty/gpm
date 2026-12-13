import { useState, useCallback } from 'react';
import useChargement from 'hooks/useChargement';
import { useParams } from 'react-router';
import { Row, Col } from 'react-bootstrap';
import PageHeader from 'components/common/PageHeader';

import LoaderInfiniteLoop from 'components/loaderInfiniteLoop';

import UserInfo from './userInfo';
import UtilisateurAccess from './utilisateurAccess';
import UtilisateurMFA from './utilisateurMFA';
import UtilisateurCnilDelete from './utilisateurCnilDelete';
import ProfilRecapDroitsUtilisateurBox from '../profils/profilRecapDroitsUtilisateurBox';

import { Axios } from 'helpers/axios';

/**
 * Page `/teamUtilisateurs/:idPersonne` : fiche d'un utilisateur (`settingsUtilisateurs/getOneUser`) —
 * informations ({@link UserInfo}), accès ({@link UtilisateurAccess}), MFA ({@link UtilisateurMFA}), anonymisation et
 * suppression ({@link UtilisateurCnilDelete}), récapitulatif des habilitations.
 */
const UtilisateurDetails = () => {
    let { idPersonne } = useParams();

    const [versionDonnees, setVersionDonnees] = useState(0);

    const [readyToDisplay, setReadyToDisplay] = useState(false);
    const [personne, setPersonne] = useState([]);

    const initPage = useCallback(
        async (estActif = () => true) => {
            try {
                const getData = await Axios.post('/settingsUtilisateurs/getOneUser', {
                    idPersonne: idPersonne,
                });
                if (!estActif()) {
                    return;
                }
                setPersonne(getData.data[0]);
                setReadyToDisplay(true);
            } catch (error) {
                console.log(error);
            }
        },
        [idPersonne],
    );

    const { recharger } = useChargement(initPage);
    const rechargerPage = () => {
        setVersionDonnees((v) => v + 1);
        recharger();
    };

    if (readyToDisplay) {
        return (
            <>
                <PageHeader
                    preTitle="Attention - Zone de paramétrage"
                    title={personne.identifiant}
                    className="mb-3"
                />

                <Row>
                    <Col md={8}>
                        <UserInfo
                            idPersonne={idPersonne}
                            key={versionDonnees}
                        />
                    </Col>
                    <Col md={4}>
                        <UtilisateurAccess
                            personne={personne}
                            recharger={rechargerPage}
                        />
                        <UtilisateurMFA
                            personne={personne}
                            recharger={rechargerPage}
                        />
                        <UtilisateurCnilDelete
                            personne={personne}
                            recharger={rechargerPage}
                        />
                    </Col>
                    <Col md={12}>
                        <ProfilRecapDroitsUtilisateurBox
                            idPersonne={idPersonne}
                            key={versionDonnees}
                        />
                    </Col>
                </Row>
            </>
        );
    } else {
        return <LoaderInfiniteLoop />;
    }
};

export default UtilisateurDetails;
