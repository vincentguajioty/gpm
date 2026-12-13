import { Suspense, use, useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import AppContext from 'context/Context';
import LimiteErreurPage from 'components/common/LimiteErreurPage';
import ChargementPage from 'components/common/ChargementPage';
import classNames from 'classnames';
import NavbarTop from 'components/navbar/top/NavbarTop';
import NavbarVertical from 'components/navbar/vertical/NavbarVertical';
import Footer from 'components/footer/Footer';
import { Alert } from 'react-bootstrap';

import HabilitationService from 'services/habilitationsService';
import ConfigurationService from 'services/configurationService';

/**
 * Mise en page des pages de l'application (utilisateur connecté, sinon redirection vers `/login`) : menu latéral, barre
 * du haut, bandeau « Application en maintenance » le cas échéant, bandeau d'avertissement pendant une délégation, page
 * courante (`<Outlet />`) et pied de page. La page est chargée à la demande ({@link ChargementPage} pendant son
 * téléchargement) et protégée par {@link LimiteErreurPage}. À chaque changement de page : retour en haut ; une ancre
 * (`#…`) dans l'adresse fait défiler jusqu'à l'élément visé.
 */
const MainLayout = () => {
    const { hash, pathname } = useLocation();
    const isKanban = pathname.includes('kanban');
    // const isChat = pathname.includes('chat');

    const {
        config: { isFluid },
    } = use(AppContext);

    useEffect(() => {
        const minuterie = setTimeout(() => {
            if (hash) {
                const id = hash.replace('#', '');
                const element = document.getElementById(id);
                if (element) {
                    element.scrollIntoView({ block: 'start', behavior: 'smooth' });
                }
            }
        }, 0);
        return () => clearTimeout(minuterie);
    }, [hash]);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    if (!HabilitationService.token) {
        return <Navigate to="/login" />;
    } else {
        return (
            <div className={isFluid ? 'container-fluid' : 'container'}>
                <NavbarVertical />
                <div className={classNames('content', { 'pb-0': isKanban })}>
                    <NavbarTop />
                    {ConfigurationService.config['maintenance'] ? (
                        <Alert variant="danger">
                            Application en maintenance, seuls les utilisateurs habilités seront en
                            mesure de se connecter.
                        </Alert>
                    ) : null}
                    {HabilitationService.delegationActive &&
                    HabilitationService.delegationActive == 1 ? (
                        <Alert variant="warning">
                            Attention, vous agissez entant que{' '}
                            {HabilitationService.habilitations.identifiant}, les actions menées via
                            cette session restent de votre responsabilité et restent tracées en
                            votre nom ({HabilitationService.habilitationsInitial.identifiant}).
                        </Alert>
                    ) : null}
                    {/* Page chargée à la demande : chargeur pendant son téléchargement, écran d'erreur s'il échoue */}
                    <LimiteErreurPage chemin={pathname}>
                        <Suspense fallback={<ChargementPage />}>
                            <Outlet />
                        </Suspense>
                    </LimiteErreurPage>
                    <Footer />
                </div>
            </div>
        );
    }
};

export default MainLayout;
