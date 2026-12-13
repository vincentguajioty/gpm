import FalconComponentCard from 'components/common/FalconComponentCard';

import ProfilRecapDroitsUtilisateur from './profilRecapDroitsUtilisateur';

/**
 * Carte « Récapitulatif des habilitations » ({@link ProfilRecapDroitsUtilisateur}).
 *
 * @param {object} props
 * @param {number|string} props.idPersonne Utilisateur.
 */
const ProfilRecapDroitsUtilisateurBox = ({ idPersonne }) => {
    return (
        <FalconComponentCard>
            <FalconComponentCard.Header title="Récapitulatif des habilitations"></FalconComponentCard.Header>
            <FalconComponentCard.Body>
                <ProfilRecapDroitsUtilisateur idPersonne={idPersonne} />
            </FalconComponentCard.Body>
        </FalconComponentCard>
    );
};

export default ProfilRecapDroitsUtilisateurBox;
