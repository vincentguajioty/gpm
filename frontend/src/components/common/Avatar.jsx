import { isIterableArray } from 'helpers/utils';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Flex from './Flex';

/**
 * Pastille d'avatar (thème Falcon). Affiche, par ordre de priorité : l'image `src` (ou une mosaïque de trois
 * images), les initiales de `name`, l'icône `icon`, sinon l'emoji.
 *
 * @param {object} props
 * @param {string|string[]} [props.src] Image, ou trois images pour une mosaïque.
 * @param {string} [props.name] Nom dont les initiales sont affichées (ou le nom entier avec `isExact`).
 * @param {boolean} [props.isExact=false] Affiche `name` tel quel au lieu de ses initiales.
 * @param {import('@fortawesome/fontawesome-svg-core').IconProp} [props.icon] Icône FontAwesome.
 * @param {string} [props.emoji='😊'] Emoji affiché à défaut d'autre contenu.
 * @param {string} [props.size='xl'] Taille (`s`, `m`, `l`, `xl`, `2xl` … `5xl` : classes `avatar-*` du thème).
 * @param {string|false} [props.rounded='circle'] Arrondi (`circle`, ou `false` pour un arrondi simple).
 * @param {string} [props.className] Classes du conteneur.
 * @param {string} [props.mediaClass] Classes de l'image ou de la pastille.
 *
 * @example
 * // Menu du profil (ProfileDropdown) : initiales de l'utilisateur connecté
 * <Avatar
 *     size="l"
 *     name={HabilitationService.habilitations.prenomPersonne + ' ' + HabilitationService.habilitations.nomPersonne}
 * />
 */
const Avatar = ({
    size = 'xl',
    rounded = 'circle',
    src,
    name,
    emoji = '😊',
    className,
    mediaClass,
    isExact = false,
    icon,
}) => {
    const classNames = ['avatar', `avatar-${size}`, className].join(' ');
    const mediaClasses = [rounded ? `rounded-${rounded}` : 'rounded', mediaClass].join(' ');

    const getAvatar = () => {
        if (src) {
            if (isIterableArray(src)) {
                return (
                    <div className={`${mediaClasses} overflow-hidden h-100 d-flex`}>
                        <div className="w-50 border-right">
                            <img
                                src={src[0]}
                                alt=""
                            />
                        </div>
                        <div className="w-50 d-flex flex-column">
                            <img
                                src={src[1]}
                                alt=""
                                className="h-50 border-bottom"
                            />
                            <img
                                src={src[2]}
                                alt=""
                                className="h-50"
                            />
                        </div>
                    </div>
                );
            } else {
                return (
                    <img
                        className={mediaClasses}
                        src={src}
                        alt=""
                    />
                );
            }
        }

        if (name) {
            return (
                <div className={`avatar-name ${mediaClasses}`}>
                    <span>{isExact ? name : name.match(/\b\w/g).join('')}</span>
                </div>
            );
        }

        if (icon) {
            return (
                <Flex className={`avatar-name ${mediaClasses}`}>
                    <FontAwesomeIcon icon={icon} />
                </Flex>
            );
        }

        return (
            <div className={`avatar-emoji ${mediaClasses}`}>
                <span
                    role="img"
                    aria-label="Emoji"
                >
                    {emoji}
                </span>
            </div>
        );
    };

    return <div className={classNames}>{getAvatar()}</div>;
};

export default Avatar;
