import classNames from 'classnames';

/**
 * Fond d'image (ou de vidéo) placé derrière le contenu de son parent (classe `bg-holder` du thème : le parent doit
 * être positionné, ex. `position-relative`).
 *
 * @param {object} props
 * @param {string} props.image Image de fond.
 * @param {boolean|string} [props.overlay] Voile sur l'image ; une chaîne choisit la variante (`overlay-<valeur>`).
 * @param {string|{x?: string, y?: string}} [props.position] Position de l'image (`background-position`).
 * @param {string[]} [props.video] Sources d'une vidéo de fond (type déduit de l'extension).
 * @param {string} [props.className] Classes supplémentaires.
 * @param {object} [props.style] Styles supplémentaires.
 *
 * @example
 * // Pages de connexion (AuthCGULayout)
 * <div className="position-relative p-4 pt-md-5 pb-md-7">
 *     <Background image={halfCircle} className="bg-auth-card-shape" />
 *     …
 * </div>
 */
const Background = ({ image, overlay, position, video, className, style }) => {
    const bgStyle = { backgroundImage: `url(${image})`, ...style };
    if (typeof position === 'string') {
        bgStyle.backgroundPosition = position;
    } else if (typeof position === 'object') {
        position.x && (bgStyle.backgroundPositionX = position.x);
        position.y && (bgStyle.backgroundPositionY = position.y);
    }

    return (
        <div
            className={classNames(
                'bg-holder',
                {
                    overlay: overlay,
                    [`overlay-${overlay}`]: typeof overlay === 'string',
                },
                className,
            )}
            style={bgStyle}
        >
            {video && (
                <video
                    className="bg-video"
                    autoPlay
                    loop
                    muted
                    playsInline
                >
                    {video.map((src) => (
                        <source
                            key={src}
                            src={src}
                            type={`video/${src.split('.').pop()}`}
                        />
                    ))}
                </video>
            )}
        </div>
    );
};

export default Background;
