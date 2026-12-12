import { Nav, Row, Col } from 'react-bootstrap';
import { getFlatRoutes } from 'helpers/utils';
import NavbarNavLink from './NavbarNavLink';

const NavbarDropdownApp = ({ items }) => {
    const routes = getFlatRoutes(items);

    return (
        <Row>
            <Col md={12}>
                <Nav className="flex-column">
                    {routes.unTitled.map((route) => (
                        <NavbarNavLink
                            key={route.name}
                            route={route}
                        />
                    ))}
                </Nav>
            </Col>
        </Row>
    );
};

export default NavbarDropdownApp;
