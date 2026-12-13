import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import IconButton from 'components/common/IconButton';
import ProfileDropdown from 'components/navbar/top/ProfileDropdown';
import AppContext from 'context/Context';
import { use } from 'react';
import { Nav, OverlayTrigger, Tooltip } from 'react-bootstrap';

import HabilitationService from 'services/habilitationsService';
import { fermerSessionDeleguee } from 'helpers/delegation';

/**
 * Partie droite de la barre du haut : bascule mode jour / mode nuit, puis {@link ProfileDropdown} ; pendant une
 * délégation (connexion en tant qu'un autre utilisateur), le bouton « Retour à la session initiale » remplace le menu
 * du profil.
 */
const TopNavRightSideNavItem = () => {
    const {
        config: { isDark, isRTL },
        setConfig,
    } = use(AppContext);

    const backToInitialSession = async () => {
        await fermerSessionDeleguee();
        location.reload();
    };

    return (
        <Nav
            navbar
            className="navbar-nav-icons ms-auto flex-row align-items-center"
            as="ul"
        >
            <Nav.Item as={'li'}>
                <Nav.Link
                    className="px-2 theme-control-toggle"
                    onClick={() => setConfig('isDark', !isDark)}
                >
                    <OverlayTrigger
                        key="left"
                        placement={isRTL ? 'bottom' : 'left'}
                        overlay={
                            <Tooltip id="ThemeColor">
                                {isDark ? 'Switch to light theme' : 'Switch to dark theme'}
                            </Tooltip>
                        }
                    >
                        <div className="theme-control-toggle-label">
                            <FontAwesomeIcon
                                icon={isDark ? 'sun' : 'moon'}
                                className="fs-0"
                            />
                        </div>
                    </OverlayTrigger>
                </Nav.Link>
            </Nav.Item>

            {HabilitationService.delegationActive && HabilitationService.delegationActive == 1 ? (
                <IconButton
                    variant="outline-danger"
                    onClick={backToInitialSession}
                    icon="user-secret"
                >
                    Retour à la session initiale
                </IconButton>
            ) : (
                <ProfileDropdown />
            )}
        </Nav>
    );
};

export default TopNavRightSideNavItem;
