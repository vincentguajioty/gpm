import classNames from 'classnames';

// Badge rendu en <span> (classe .badge en inline-block) : il peut ainsi figurer dans un paragraphe (un <div> dans un
// <p> est invalide)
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
