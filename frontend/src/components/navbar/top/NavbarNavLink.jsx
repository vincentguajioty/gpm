import { useContext } from 'react';
import { Nav } from 'react-bootstrap';
import classNames from 'classnames';
import { Link } from 'react-router';
import AppContext from 'context/Context';

const NavbarNavLink = ({ title, route }) => {
    const {
        config: { navbarCollapsed, showBurgerMenu },
        setConfig,
    } = useContext(AppContext);

    const handleClick = () => {
        if (navbarCollapsed) {
            setConfig('navbarCollapsed', !navbarCollapsed);
        }
        if (showBurgerMenu) {
            setConfig('showBurgerMenu', !showBurgerMenu);
        }
    };
    return (
        <Nav.Link
            as={title ? 'p' : Link}
            className={classNames('fw-medium', {
                'text-500': !route?.active,
                'text-700 mb-0 fw-bold': title,
                'py-1': !title,
                'link-600': !title && route?.active,
            })}
            to={route?.to}
            onClick={handleClick}
        >
            {title ? title : route.name}
        </Nav.Link>
    );
};

export default NavbarNavLink;
