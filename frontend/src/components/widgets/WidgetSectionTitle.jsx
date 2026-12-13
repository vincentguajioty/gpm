import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Flex from 'components/common/Flex';
import { Col } from 'react-bootstrap';

/**
 * Titre de section : icône dans une pastille, titre souligné d'un trait jusqu'au bord et sous-titre.
 *
 * @param {object} props
 * @param {React.ReactNode} props.title Titre.
 * @param {React.ReactNode} [props.subtitle] Sous-titre.
 * @param {import('@fortawesome/fontawesome-svg-core').IconProp} props.icon Icône.
 * @param {string} [props.transform] Transformation FontAwesome de l'icône (ex. `'shrink-2'`).
 * @param {string} [props.className] Classes supplémentaires.
 *
 * @example
 * // Inventaire d'un lot en cours (inventaireEnCours)
 * <WidgetSectionTitle
 *     icon="barcode"
 *     title="Méthode 1"
 *     subtitle="Scan à la volée"
 *     transform="shrink-2"
 *     className="mb-4 mt-3"
 * />
 */
const WidgetSectionTitle = ({ title, subtitle, icon, transform, className }) => {
    return (
        <Flex className={className}>
            <span className="fa-stack ms-n1 me-2">
                <FontAwesomeIcon
                    icon="circle"
                    className="text-300 fa-stack-2x"
                />
                <FontAwesomeIcon
                    icon={icon}
                    transform={transform}
                    className="text-primary fa-stack-1x"
                    inverse
                />
            </span>
            <Col>
                <h5 className="mb-0 text-primary position-relative">
                    <span className="bg-200 dark__bg-1100 pe-3">{title}</span>
                    <span className="border position-absolute top-50 translate-middle-y w-100 start-0 z-index--1"></span>
                </h5>
                <p className="mb-0">{subtitle}</p>
            </Col>
        </Flex>
    );
};

export default WidgetSectionTitle;
