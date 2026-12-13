import classNames from 'classnames';
import { Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

/**
 * Bouton avec une icône, avant (par défaut) ou après son texte.
 *
 * @param {object} props
 * @param {import('@fortawesome/fontawesome-svg-core').IconProp} props.icon Icône FontAwesome (ex. `'plus'`).
 * @param {React.ReactNode} [props.children] Texte du bouton (sans texte : bouton icône seule).
 * @param {'left'|'right'} [props.iconAlign='left'] Position de l'icône.
 * @param {string} [props.iconClassName] Classes de l'icône.
 * @param {string} [props.transform] Transformation FontAwesome de l'icône (ex. `'shrink-3'`).
 * Autres props : transmises au `<Button>` react-bootstrap (ex. `onClick`, `variant`, `size`).
 *
 * @example
 * // Liste des fournisseurs : ouvrir la fiche
 * <IconButton
 *     icon="eye"
 *     size="sm"
 *     variant="outline-primary"
 *     className="me-1"
 *     onClick={() => navigate('/fournisseurs/' + row.original.idFournisseur)}
 * />
 */
const IconButton = ({ icon, iconAlign = 'left', iconClassName, transform, children, ...rest }) => (
    <Button {...rest}>
        {iconAlign === 'right' && children}
        <FontAwesomeIcon
            icon={icon}
            className={classNames(iconClassName, {
                'me-1': children && iconAlign === 'left',
                'ms-1': children && iconAlign === 'right',
            })}
            transform={transform}
        />
        {iconAlign === 'left' || iconAlign === 'middle' ? children : false}
    </Button>
);

export default IconButton;
