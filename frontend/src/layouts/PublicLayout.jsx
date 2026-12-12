import { Suspense, use, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import AppContext from 'context/Context';
import LimiteErreurPage from 'components/common/LimiteErreurPage';
import ChargementPage from 'components/common/ChargementPage';
import classNames from 'classnames';
import NavbarTop from 'components/navbar/publicTop/NavbarTop';
import NavbarVertical from 'components/navbar/publicNavBar/NavbarVertical';
import Footer from 'components/footer/Footer';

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

    return (
        <div className={isFluid ? 'container-fluid' : 'container'}>
            <NavbarVertical />
            <div className={classNames('content', { 'pb-0': isKanban })}>
                <NavbarTop />
                {/*------ Main Routes ------*/}
                {/* Page chargée à la demande : chargeur pendant son téléchargement, écran d'erreur s'il échoue */}
                <LimiteErreurPage chemin={pathname}>
                    <Suspense fallback={<ChargementPage />}>
                        <Outlet />
                    </Suspense>
                </LimiteErreurPage>
                {!isKanban && <Footer />}
            </div>
        </div>
    );
};

export default MainLayout;
