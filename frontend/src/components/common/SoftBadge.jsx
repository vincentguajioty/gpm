import classNames from 'classnames';

/**
 * Badge en couleur atténuée (classes `badge-soft-*` du thème). Rendu en `<span>` (classe `.badge` en inline-block) :
 * il peut ainsi figurer dans un paragraphe (un `<div>` dans un `<p>` est invalide).
 *
 * @param {object} props
 * @param {React.ReactNode} props.children Texte du badge.
 * @param {string} [props.bg='primary'] Couleur (`primary`, `success`, `warning`, `danger`, `info`, `secondary`).
 * @param {boolean} [props.pill] Bords entièrement arrondis.
 * @param {string} [props.className] Classes supplémentaires.
 *
 * @example
 * // Centres de coûts : centre ouvert
 * <SoftBadge bg="success">{value}</SoftBadge>
 */
const SoftBadge = ({ bg = 'primary', pill, children, className }) => {
    return (
        <span
            className={classNames(className, `badge badge-soft-${bg}`, {
                'rounded-pill': pill,
            })}
        >
            {children}
        </span>
    );
};

export default SoftBadge;
