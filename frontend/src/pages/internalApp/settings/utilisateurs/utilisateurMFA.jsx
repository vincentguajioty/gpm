import FalconComponentCard from 'components/common/FalconComponentCard';
import { Alert } from 'react-bootstrap';
import IconButton from 'components/common/IconButton';

import { Axios } from 'helpers/axios';

/**
 * Carte « MFA » d'un utilisateur : état, et désactivation (`settingsUtilisateurs/disableMfa`).
 *
 * @param {object} props
 * @param {object} props.personne Utilisateur chargé (`settingsUtilisateurs/getOneUser`).
 * @param {Function} props.recharger Recharge les données après un enregistrement.
 */
const UtilisateurMFA = ({ personne, recharger }) => {
    const disableMFA = async () => {
        try {
            await Axios.post('settingsUtilisateurs/disableMfa', {
                idPersonne: personne.idPersonne,
            });
            recharger();
        } catch (error) {
            console.log(error);
        }
    };

    return (
        <>
            <FalconComponentCard>
                <FalconComponentCard.Header title="MFA"></FalconComponentCard.Header>
                <FalconComponentCard.Body>
                    {personne.mfaEnabled ? (
                        <>
                            <Alert variant="success">MFA actif pour cet utilisateur</Alert>
                            <IconButton
                                icon="unlink"
                                variant="warning"
                                onClick={disableMFA}
                            >
                                Désactiver le MFA
                            </IconButton>
                        </>
                    ) : (
                        <Alert variant="secondary">MFA inactif pour cet utilisateur</Alert>
                    )}
                </FalconComponentCard.Body>
            </FalconComponentCard>
        </>
    );
};

export default UtilisateurMFA;
