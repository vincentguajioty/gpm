import { useEffect } from 'react';
import LogoutContent from 'components/connexion/LogoutContent';

import { Axios } from 'helpers/axios';
import HabilitationService from 'services/habilitationsService';

/**
 * Page `/logout` : efface la session du navigateur, ferme la session côté serveur (`POST dropSession`), vide les
 * caches du navigateur, puis affiche « A bientôt ! » ({@link LogoutContent}).
 */
const Logout = () => {
    const clean = async () => {
        const tokenToClean = HabilitationService.token;
        HabilitationService.disconnect();
        await Axios.post('dropSession', {
            jwtToken: tokenToClean,
        });

        caches.keys().then((names) => {
            names.forEach((name) => {
                caches.delete(name);
            });
        });
    };

    useEffect(() => {
        clean();
    }, []);

    return (
        <div className="text-center">
            <LogoutContent
                layout="split"
                titleTag="h3"
            />
        </div>
    );
};

export default Logout;
