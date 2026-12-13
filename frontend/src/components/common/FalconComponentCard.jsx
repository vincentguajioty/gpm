import { use } from 'react';
import { Card, Tab, Row, Col } from 'react-bootstrap';
import FalconCardBody from './FalconCardBody';
import classNames from 'classnames';
import Flex from './Flex';
import { camelize } from '../../helpers/utils';
import AppContext from 'context/Context';

/**
 * En-tête d'une {@link FalconComponentCard} (`<FalconComponentCard.Header>`) : titre facultatif, puis contenu libre.
 *
 * @param {object} props
 * @param {string} [props.title] Titre (sert aussi d'ancre `#titreEnCamelCase`).
 * @param {React.ReactNode} [props.children] Contenu sous le titre (boutons, onglets…).
 * @param {boolean} [props.light] Fond clair (`bg-light`).
 * @param {string} [props.className] Classes supplémentaires.
 */
const FalconComponentCardHeader = ({ light, className, title, children }) => {
    const {
        config: { isRTL },
    } = use(AppContext);
    return (
        <Card.Header className={classNames({ 'bg-light': light }, className)}>
            <Row
                className={classNames('g-2', {
                    'align-items-center': !children,
                    'align-items-end ': children,
                })}
            >
                <Col>
                    {title && (
                        <Flex>
                            <h5
                                className="mb-0 hover-actions-trigger text-truncate text-nowrap"
                                id={camelize(title)}
                            >
                                {isRTL ? (
                                    <>
                                        {/* Ancre de la carte : un lien « #… » natif suffit (remplace HashLink) */}
                                        <a
                                            href={`#${camelize(title)}`}
                                            className="hover-actions ps-2"
                                            style={{ top: 0, left: '-25px' }}
                                        >
                                            #
                                        </a>
                                        {title}
                                    </>
                                ) : (
                                    <>
                                        {title}
                                        {/* Ancre de la carte : un lien « #… » natif suffit (remplace HashLink) */}
                                        <a
                                            href={`#${camelize(title)}`}
                                            className="hover-actions ps-2"
                                            style={{ top: 0, right: '-25px' }}
                                        >
                                            #
                                        </a>
                                    </>
                                )}
                            </h5>
                        </Flex>
                    )}
                    {children}
                </Col>
            </Row>
        </Card.Header>
    );
};

/**
 * Carte de contenu la plus utilisée de GPM : `<FalconComponentCard.Header>` (titre, boutons) puis
 * `<FalconComponentCard.Body>` ({@link FalconCardBody}). Marge basse `mb-3` par défaut.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children `Header` et `Body` (ou plusieurs sections avec `multiSections`).
 * @param {boolean} [props.multiSections] Enfants affichés tels quels (sinon placés dans un `Tab.Container`,
 *        nécessaire à `Body`).
 * @param {boolean} [props.noGuttersBottom] Sans la marge basse.
 * Autres props : transmises à la `<Card>`.
 *
 * @example
 * // Liste des fournisseurs
 * <FalconComponentCard noGuttersBottom className="mb-3">
 *     <FalconComponentCard.Body noLight>
 *         {readyToDisplay ? <GPMtable … /> : <LoaderInfiniteLoop />}
 *     </FalconComponentCard.Body>
 * </FalconComponentCard>
 */
const FalconComponentCard = ({ children, multiSections, noGuttersBottom, ...rest }) => {
    return (
        <Card
            className={classNames({ 'mb-3': !noGuttersBottom })}
            {...rest}
        >
            {multiSections ? (
                <>{children}</>
            ) : (
                <Tab.Container defaultActiveKey="preview">{children}</Tab.Container>
            )}
        </Card>
    );
};

FalconComponentCard.Header = FalconComponentCardHeader;
FalconComponentCard.Body = FalconCardBody;

export default FalconComponentCard;
