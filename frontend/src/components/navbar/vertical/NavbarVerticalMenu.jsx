import classNames from 'classnames';
import AppContext from 'context/Context';
import { use, useState } from 'react';
import { Collapse, Nav } from 'react-bootstrap';
import { NavLink, useLocation } from 'react-router';
import NavbarVerticalMenuItem from './NavbarVerticalMenuItem';

/**
 * Entrée repliable du menu latéral (route avec des enfants), ouverte d'office si la page courante en fait partie.
 *
 * @param {object} props
 * @param {object} props.route Route parente (voir {@link NavbarVerticalMenu}).
 */
const CollapseItems = ({ route }) => {
    const { pathname } = useLocation();

    const openCollapse = (childrens) => {
        const checkLink = (children) => {
            if (children.to === pathname) {
                return true;
            }
            return (
                Object.prototype.hasOwnProperty.call(children, 'children') &&
                children.children.some(checkLink)
            );
        };
        return childrens.some(checkLink);
    };

    const [open, setOpen] = useState(() => openCollapse(route.children));

    return (
        <Nav.Item as="li">
            <Nav.Link
                onClick={() => {
                    setOpen(!open);
                }}
                className={classNames('dropdown-indicator cursor-pointer', {
                    'text-500': !route.active,
                })}
                aria-expanded={open}
                // {...route}
            >
                <NavbarVerticalMenuItem route={route} />
            </Nav.Link>
            <Collapse in={open}>
                <Nav
                    className="flex-column nav"
                    as="ul"
                >
                    <NavbarVerticalMenu routes={route.children} />
                </Nav>
            </Collapse>
        </Nav.Item>
    );
};

/**
 * Entrées du menu latéral, récursivement : lien (`NavLink`, actif sur la page courante) ou groupe repliable
 * ({@link CollapseItems}). Un clic sur un lien referme le menu sur mobile.
 *
 * @param {object} props
 * @param {Array<{name: string, to?: string, icon?: import('@fortawesome/fontawesome-svg-core').IconProp,
 *        exact?: boolean, active?: boolean, badge?: {type: string, text: string}, children?: Array<object>}>}
 *        props.routes Routes du plan du site : nom affiché, adresse, icône, correspondance exacte de l'adresse, entrée
 *        active (sinon grisée), badge, sous-routes.
 */
const NavbarVerticalMenu = ({ routes }) => {
    const {
        config: { showBurgerMenu },
        setConfig,
    } = use(AppContext);

    const handleNavItemClick = () => {
        if (showBurgerMenu) {
            setConfig('showBurgerMenu', !showBurgerMenu);
        }
    };
    return routes.map((route) => {
        if (!route.children) {
            return (
                <Nav.Item
                    as="li"
                    key={route.name}
                    onClick={handleNavItemClick}
                >
                    <NavLink
                        end={route.exact}
                        to={route.to}
                        state={{ open: route.to === '/authentication-modal' }}
                        className={({ isActive }) =>
                            isActive && route.to !== '#!' ? 'active nav-link' : 'nav-link'
                        }
                    >
                        <NavbarVerticalMenuItem route={route} />
                    </NavLink>
                </Nav.Item>
            );
        }
        return (
            <CollapseItems
                route={route}
                key={route.name}
            />
        );
    });
};

export default NavbarVerticalMenu;
