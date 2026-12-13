import IconButton from 'components/common/IconButton';

/**
 * Bouton « Quitter le mode de déchiffrement des données » : efface le jeton de déverrouillage.
 *
 * @param {object} props
 * @param {Function} props.recharger Recharge la page.
 */
const AesFournisseursLock = ({ recharger }) => {
    const lockAccess = async () => {
        try {
            sessionStorage.removeItem('aesToken');
            sessionStorage.removeItem('aesTokenValidUntil');
            recharger();
        } catch (e) {
            console.log(e);
        }
    };

    return (
        <>
            <IconButton
                variant="outline-success"
                icon="lock"
                onClick={lockAccess}
                className="me-1"
            >
                Quitter le mode de déchiffrement des données
            </IconButton>
        </>
    );
};

export default AesFournisseursLock;
