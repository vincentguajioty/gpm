import IconButton from 'components/common/IconButton';

const ActionsMassivesLock = ({ recharger }) => {
    const lockAccess = async () => {
        try {
            sessionStorage.removeItem('amToken');
            sessionStorage.removeItem('amTokenValidUntil');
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
                Quitter la fonctionnalité d'actions massives
            </IconButton>
        </>
    );
};

export default ActionsMassivesLock;
