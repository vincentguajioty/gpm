import classNames from 'classnames';
import { Card, Col, Row } from 'react-bootstrap';
import Background from './Background';
import corner4 from 'assets/img/illustrations/corner-4.png';
import QRCode from 'react-qr-code';

/**
 * En-tête de page, utilisé par la plupart des pages : carte avec un sur-titre, le titre, une description
 * facultative (affichée en texte, jamais interprétée en HTML) et un QR code facultatif à droite.
 *
 * @param {object} props
 * @param {React.ReactNode} props.title Titre de la page.
 * @param {React.ReactNode} [props.preTitle] Sur-titre (rubrique, ou avertissement d'une zone de paramétrage).
 * @param {string} [props.titleTag='h3'] Balise du titre.
 * @param {string} [props.description] Texte sous le titre.
 * @param {string} [props.image] Image de fond (coin décoratif du thème par défaut).
 * @param {object} [props.col={ lg: 8 }] Props de la colonne du texte.
 * @param {React.ReactNode} [props.children] Contenu ajouté sous la description.
 * @param {string|null} [props.qrCodeURL=null] Adresse encodée dans un QR code affiché à droite.
 * Autres props : transmises à la `<Card>` (ex. `className="mb-3"`).
 *
 * @example
 * <PageHeader preTitle="Lots opérationnels" title="Lots" className="mb-3" />
 */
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
