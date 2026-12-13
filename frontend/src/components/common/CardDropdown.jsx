import { use } from 'react';
import { Dropdown } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import classNames from 'classnames';
import AppContext from 'context/Context';

/**
 * Menu déroulant « … » d'une carte ou d'une ligne de tableau (bouton discret, menu aligné à droite, ou à gauche en
 * RTL). Sans `children`, le menu affiche les entrées de démonstration du thème (« View », « Export », « Remove ») :
 * toujours fournir les entrées.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children Entrées du menu (`<Dropdown.Item>`).
 * @param {import('@fortawesome/fontawesome-svg-core').IconProp} [props.icon='ellipsis-h'] Icône du bouton.
 * @param {string} [props.btnRevealClass] Classe du bouton à la place de `btn-reveal` (bouton visible au survol de
 *        l'élément `btn-reveal-trigger`).
 * @param {string} [props.drop] Sens d'ouverture (`up`, `down`, `start`, `end`).
 *
 * @example
 * // Pièces jointes d'un centre de coûts (oneCentrePJ)
 * <CardDropdown>
 *     <div className="py-2">
 *         <Dropdown.Item className="text-info" onClick={() => displayOnePDF(row.original.urlFichierDocCouts)}>
 *             Afficher le PDF
 *         </Dropdown.Item>
 *         …
 *     </div>
 * </CardDropdown>
 */
const CardDropdown = ({ btnRevealClass, drop, children, icon = 'ellipsis-h' }) => {
    const {
        config: { isRTL },
    } = use(AppContext);

    return (
        <Dropdown
            className="font-sans-serif btn-reveal-trigger"
            align={isRTL ? 'start' : 'end'}
            drop={drop}
        >
            <Dropdown.Toggle
                variant="link"
                size="sm"
                data-boundary="viewport"
                className={classNames('text-600', {
                    [btnRevealClass]: btnRevealClass,
                    'btn-reveal': !btnRevealClass,
                })}
            >
                <FontAwesomeIcon
                    icon={icon}
                    className="fs--2"
                />
            </Dropdown.Toggle>
            <Dropdown.Menu className="border py-0">
                {children}
                {!children && (
                    <div className="py-2">
                        <Dropdown.Item>View</Dropdown.Item>
                        <Dropdown.Item>Export</Dropdown.Item>
                        <Dropdown.Divider />
                        <Dropdown.Item className="text-danger">Remove</Dropdown.Item>
                    </div>
                )}
            </Dropdown.Menu>
        </Dropdown>
    );
};

export default CardDropdown;
