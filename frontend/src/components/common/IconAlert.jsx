import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Alert, CloseButton } from 'react-bootstrap';
import classNames from 'classnames';

/**
 * Alerte react-bootstrap précédée d'une pastille d'icône assortie à sa couleur (coche, « i », « ! » ou croix).
 *
 * @param {object} props
 * @param {'success'|'info'|'warning'|'danger'} props.variant Couleur, qui choisit aussi l'icône.
 * @param {React.ReactNode} props.children Message.
 * @param {boolean} [props.dismissible] Ajoute un bouton de fermeture.
 * @param {Function} [props.onClose] Action du bouton de fermeture.
 * @param {string} [props.className] Classes supplémentaires.
 * Autres props : transmises à l'`<Alert>`.
 *
 * @example
 * // Mot de passe oublié (loginPwdForgottenInit)
 * <IconAlert variant="success">
 *     Si ce nom d'utilisateur correspond à un compte local et que l'adresse est la sienne, un mail contenant un lien
 *     (valable 30 minutes) vient de lui être envoyé. …
 * </IconAlert>
 */
const IconAlert = ({ variant, dismissible, children, className, onClose, ...rest }) => {
    const icon = {
        success: 'check-circle',
        info: 'info-circle',
        warning: 'exclamation-circle',
        danger: 'times-circle',
    };
    return (
        <Alert
            variant={variant}
            className={classNames(className, 'd-flex align-items-center')}
            {...rest}
        >
            <div
                className={`bg-${variant} d-flex flex-center me-3 rounded-circle shadow-sm border-0`}
                style={{ height: '2.5rem', width: '2.5rem' }}
            >
                <FontAwesomeIcon
                    icon={icon[variant]}
                    className="text-white fs-3"
                />
            </div>
            <div className="flex-1">{children}</div>
            {dismissible && <CloseButton onClick={onClose} />}
        </Alert>
    );
};

export default IconAlert;
