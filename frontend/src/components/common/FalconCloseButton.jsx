import classNames from 'classnames';
import AppContext from 'context/Context';
import { use } from 'react';
import { CloseButton } from 'react-bootstrap';

/**
 * Bouton de fermeture « × » (modales, panneaux latéraux), blanc en thème sombre.
 *
 * @param {object} props
 * @param {Function} [props.onClick] Action à la fermeture.
 * @param {string} [props.size] Taille (`sm`, `lg` : classe `btn-<size>`).
 * @param {boolean} [props.noOutline] Sans contour au focus.
 * @param {string} [props.variant] Variante du `<CloseButton>` (par défaut : `white` en thème sombre).
 * @param {string} [props.className] Classes supplémentaires.
 * Autres props : transmises au `<CloseButton>` react-bootstrap.
 *
 * @example
 * // Confirmation de suppression d'un paramètre (SettingsMetierCRUD)
 * <Modal.Header>
 *     <Modal.Title>Suppression</Modal.Title>
 *     <FalconCloseButton onClick={handleCloseDeleteModal} />
 * </Modal.Header>
 */
const FalconCloseButton = ({ size, onClick, noOutline, variant, className, ...rest }) => {
    const {
        config: { isDark },
    } = use(AppContext);
    return (
        <CloseButton
            variant={variant ? variant : isDark ? 'white' : undefined}
            className={classNames('btn', {
                [`btn-${size}`]: size,
                'outline-none': noOutline,
                [className]: className,
            })}
            onClick={onClick && onClick}
            {...rest}
        />
    );
};

export default FalconCloseButton;
