import { useContext } from 'react';
import { Card, Tab, Row, Col } from 'react-bootstrap';
import FalconCardBody from './FalconCardBody';
import classNames from 'classnames';
import Flex from './Flex';
import { camelize } from '../../helpers/utils';
import AppContext from 'context/Context';

const FalconComponentCardHeader = ({ light, className, title, children }) => {
    const {
        config: { isRTL },
    } = useContext(AppContext);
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
