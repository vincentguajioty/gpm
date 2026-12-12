import classNames from 'classnames';
import { Card, Col, Row } from 'react-bootstrap';
import Background from './Background';
import corner4 from 'assets/img/illustrations/corner-4.png';
import QRCode from 'react-qr-code';

const PageHeader = ({
    title,
    preTitle,
    titleTag: TitleTag = 'h3',
    description,
    image = corner4,
    col = { lg: 8 },
    children,
    qrCodeURL = null,
    ...rest
}) => (
    <Card {...rest}>
        <Background
            image={image}
            className="bg-card d-none d-sm-block"
            style={{
                borderTopRightRadius: '0.375rem',
                borderBottomRightRadius: '0.375rem',
            }}
        />
        <Card.Body className="position-relative">
            <Row>
                <Col {...col}>
                    {preTitle && <h6 className="text-600">{preTitle}</h6>}
                    <TitleTag className="mb-0">{title}</TitleTag>
                    {description && (
                        // Affichée en texte : la description contient des saisies (fournisseur, événement d'une consommation
                        // publique...) ; interprétée en HTML, elle permettait d'exécuter du script chez les autres utilisateurs
                        <p className={classNames('mt-2', { 'mb-0': !children })}>{description}</p>
                    )}
                    {children}
                </Col>
                {qrCodeURL != null ? (
                    <Col>
                        <QRCode
                            value={qrCodeURL}
                            style={{ height: 'auto', maxWidth: '20%', width: '20%' }}
                        />
                    </Col>
                ) : null}
            </Row>
        </Card.Body>
    </Card>
);

export default PageHeader;
