import { Card, Col, Row } from 'react-bootstrap';
import Logo from 'components/common/Logo';
import Section from 'components/common/Section';
import { Outlet } from 'react-router';

/**
 * Mise en page de la connexion (`/login`) et de la déconnexion (`/logout`) : logo puis une carte avec la page
 * (`<Outlet />`), centrés.
 */
const AuthSimpleLayout = () => {
    return (
        <Section className="py-0">
            <Row className="flex-center min-vh-100 py-6">
                <Col
                    sm={10}
                    md={8}
                    lg={6}
                    xl={5}
                    className="col-xxl-4"
                >
                    <Logo />
                    <Card>
                        <Card.Body className="p-4 p-sm-5">
                            <Outlet />
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Section>
    );
};

export default AuthSimpleLayout;
