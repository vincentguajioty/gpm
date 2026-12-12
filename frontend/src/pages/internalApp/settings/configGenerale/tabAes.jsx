import { Alert } from 'react-bootstrap';
import dayjs from 'helpers/dates';

import AesFournisseursService from 'services/aesFournisseursService';

import AesFournisseursUnlock from '../aesFournisseurs/aesFournisseursUnlock';
import AesFournisseursLock from '../aesFournisseurs/aesFournisseursLock';
import AesFournisseursChangeKey from '../aesFournisseurs/aesFournisseursChangeKey';
import AesFournisseursDisable from '../aesFournisseurs/aesFournisseursDisable';
import AesFournisseursInitKey from '../aesFournisseurs/aesFournisseursInitKey';

const ConfigGeneraleTabAES = ({ config, recharger, isLoading, setIsLoading }) => {
    return (
        <>
            {config.aesFournisseurTemoin == null ? (
                <AesFournisseursInitKey
                    recharger={recharger}
                    isLoading={isLoading}
                    setIsLoading={setIsLoading}
                />
            ) : AesFournisseursService.aesTokenValidUntil &&
              dayjs(AesFournisseursService.aesTokenValidUntil) > new Date() ? (
                <>
                    <Alert variant="warning">
                        Avant toute manipulation, il est très fortement recommandé D'ACTIVER LE MODE
                        DE MAINTENANCE et de s'assurer que PLUS PERSONNE N'EST CONNECTE SUR LA
                        PLATEFORME.
                    </Alert>
                    <AesFournisseursChangeKey
                        recharger={recharger}
                        isLoading={isLoading}
                        setIsLoading={setIsLoading}
                    />
                    <AesFournisseursDisable
                        recharger={recharger}
                        isLoading={isLoading}
                        setIsLoading={setIsLoading}
                    />
                    <AesFournisseursLock recharger={recharger} />
                </>
            ) : (
                <AesFournisseursUnlock
                    recharger={recharger}
                    isLoading={isLoading}
                    setIsLoading={setIsLoading}
                />
            )}
        </>
    );
};

export default ConfigGeneraleTabAES;
