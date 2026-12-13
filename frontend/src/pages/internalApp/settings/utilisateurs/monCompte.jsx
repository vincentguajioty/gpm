import PageHeader from 'components/common/PageHeader';
import { Row, Col } from 'react-bootstrap';

import HabilitationService from 'services/habilitationsService';

import Password from './password';
import MFA from './mfa';
import UserInfo from './userInfo';
import ProfilRecapDroitsUtilisateurBox from '../profils/profilRecapDroitsUtilisateurBox';

/**
 * Page `/monCompte` : informations de l'utilisateur ({@link UserInfo}), mot de passe ({@link Password}), MFA
 * ({@link MFA}) et récapitulatif de ses habilitations.
 */
const Moncompte = () => {
    return (
        <>
            <PageHeader
                preTitle="Paramètres"
                title="Mon compte"
                description={HabilitationService.habilitations.identifiant}
                className="mb-3"
            />

            <Row>
                <Col md={8}>
                    <UserInfo idPersonne={HabilitationService.habilitations.idPersonne} />
                </Col>
                {!HabilitationService.delegationActive ? (
                    <Col md={4}>
                        <Password
                            checkOldPassword={true}
                            layout="box"
                        />
                        <MFA />
                    </Col>
                ) : null}
                <Col md={12}>
                    <ProfilRecapDroitsUtilisateurBox
                        idPersonne={HabilitationService.habilitations.idPersonne}
                    />
                </Col>
            </Row>
        </>
    );
};

export default Moncompte;
