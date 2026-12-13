import { use, useEffect, useRef, Fragment } from 'react';
import classNames from 'classnames';
import { Nav, Navbar, Row, Col } from 'react-bootstrap';
import { navbarBreakPoint } from 'config';
import AppContext from 'context/Context';
import Flex from 'components/common/Flex';
import Logo from 'components/common/Logo';
import NavbarVerticalMenu from './NavbarVerticalMenu';
import ToggleButton from './ToggleButton';
import routes from 'routes/publicSiteMaps';
import { capitalize } from 'helpers/utils';

/**
 * Intitulé d'un groupe du menu latéral, suivi d'un trait. Défini hors de {@link NavbarVertical} : recréé à chaque
 * rendu, il était démonté puis remonté (repris de Neptune).
 *
 * @param {object} props
 * @param {string} props.label Intitulé.
 */
const NavbarLabel = ({ label }) => (
    <Nav.Item as="li">
        <Row className="mt-3 mb-2 navbar-vertical-label-wrapper">
            <Col
                xs="auto"
                className="navbar-vertical-label navbar-vertical-label"
            >
                {label}
            </Col>
            <Col className="ps-0">
                <hr className="mb-0 navbar-vertical-divider"></hr>
            </Col>
        </Row>
    </Nav.Item>
);

/**
 * Menu latéral de l'espace public (sans connexion) : logo, bouton de repli et pages de `routes/publicSiteMaps.js`
 * (accueil ; selon la configuration : tracer une consommation, déclarer un incident, ma tenue ; enfin « Se connecter »
 * ou « Accéder à l'interface »). Même fonctionnement que le menu de l'application (components/navbar/vertical) :
 * replié, il se déplie au survol (après 100 ms) ; sur mobile, il s'ouvre par le bouton de la barre du haut.
 */
const NavbarVertical = () => {
    const {
        config: { navbarStyle, isNavbarVerticalCollapsed, showBurgerMenu },
    } = use(AppContext);

    const HTMLClassList = document.getElementsByTagName('html')[0].classList;

    useEffect(() => {
        if (isNavbarVerticalCollapsed) {
            HTMLClassList.add('navbar-vertical-collapsed');
        } else {
            HTMLClassList.remove('navbar-vertical-collapsed');
        }
        return () => {
            HTMLClassList.remove('navbar-vertical-collapsed-hover');
        };
    }, [isNavbarVerticalCollapsed, HTMLClassList]);

    // Survol du menu replié : la minuterie est conservée d'un rendu à l'autre (une variable locale était perdue à
    // chaque rendu)
    const minuterieSurvolRef = useRef(null);
    const handleMouseEnter = () => {
        if (isNavbarVerticalCollapsed) {
            minuterieSurvolRef.current = setTimeout(() => {
                HTMLClassList.add('navbar-vertical-collapsed-hover');
            }, 100);
        }
    };
    const handleMouseLeave = () => {
        clearTimeout(minuterieSurvolRef.current);
        HTMLClassList.remove('navbar-vertical-collapsed-hover');
    };

    return (
        <Navbar
            expand={navbarBreakPoint}
            className={classNames('navbar-vertical', {
                [`navbar-${navbarStyle}`]: navbarStyle !== 'transparent',
            })}
            variant="light"
        >
            <Flex alignItems="center">
                <ToggleButton />
                <Logo
                    at="navbar-vertical"
                    width={40}
                />
            </Flex>
            <Navbar.Collapse
                in={showBurgerMenu}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                style={{
                    backgroundImage: navbarStyle === 'none',
                }}
            >
                <div className="navbar-vertical-content scrollbar">
                    <Nav
                        className="flex-column"
                        as="ul"
                    >
                        {routes.map((route) => (
                            <Fragment key={route.label}>
                                {!route.labelDisable && (
                                    <NavbarLabel label={capitalize(route.label)} />
                                )}
                                <NavbarVerticalMenu routes={route.children} />
                            </Fragment>
                        ))}
                    </Nav>
                </div>
            </Navbar.Collapse>
        </Navbar>
    );
};

export default NavbarVertical;
