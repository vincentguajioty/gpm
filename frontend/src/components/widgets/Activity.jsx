import { Col, Row } from 'react-bootstrap';
import { Link } from 'react-router';
import classNames from 'classnames';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import dayjs from 'helpers/dates';
import { nl2br } from 'helpers/nl2br';

/**
 * Étape d'une frise chronologique (thème Falcon) : icône, titre (lien facultatif), texte (retours à la ligne
 * conservés) et date.
 *
 * @param {object} props
 * @param {object} props.activity Étape :
 * @param {string} props.activity.title Titre.
 * @param {string} [props.activity.text] Texte.
 * @param {import('@fortawesome/fontawesome-svg-core').IconProp} props.activity.icon Icône.
 * @param {string} [props.activity.iconColor] Classe de couleur de l'icône.
 * @param {string} props.activity.time Date et heure (affichées `JJ-MM-AAAA HH:mm`).
 * @param {'completed'|'current'} [props.activity.status] État : étape passée ou en cours.
 * @param {string} [props.activity.link] Adresse du lien du titre.
 * @param {boolean} [props.isLast] Dernière étape (sans trait ni marge en dessous).
 *
 * @example
 * // Historique d'une commande (oneCommandeTimeLine)
 * {commande.timeLine.map((activity, index) => (
 *     <Activity key={activity.id} activity={activity} isLast={index === commande.timeLine.length - 1} />
 * ))}
 */
const Activity = ({ activity: { title, text, icon, iconColor, time, status, link }, isLast }) => {
    return (
        <Row
            className={classNames('g-3 recent-activity-timeline recent-activity-timeline-primary', {
                'pb-card': !isLast,
                'recent-activity-timeline-past': status === 'completed',
                'recent-activity-timeline-current': status === 'current',
            })}
        >
            <Col
                xs="auto"
                className="ps-4 ms-2"
            >
                <div className="ps-2">
                    <div className="icon-item icon-item-sm rounded-circle bg-200 shadow-none">
                        <FontAwesomeIcon
                            icon={icon}
                            className={iconColor}
                        />
                    </div>
                </div>
            </Col>
            <Col>
                <Row className={classNames('g-3', { 'border-bottom pb-card': !isLast })}>
                    <Col>
                        {link ? (
                            <Link to={link}>
                                <h6 className="text-800 mb-1">{title}</h6>
                            </Link>
                        ) : (
                            <h6 className="text-800 mb-1">{title}</h6>
                        )}
                        <p className="fs--1 text-600 mb-0">{nl2br(text)}</p>
                    </Col>
                    <Col xs="auto">
                        <p className="fs--2 text-500 mb-0">
                            {dayjs(time).format('DD-MM-YYYY HH:mm')}
                        </p>
                    </Col>
                </Row>
            </Col>
        </Row>
    );
};

export default Activity;
