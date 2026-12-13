import classNames from 'classnames';
import { Link } from 'react-router';
import logo from 'assets/img/logo.png';

import HabilitationService from 'services/habilitationsService';

/**
 * Logo et nom de l'application (`APP_NAME` de `env.js`, `APP_NAME_SHORT` sur petit écran), lien vers l'accueil :
 * `/home` pour un utilisateur connecté, `/` (espace public) sinon.
 *
 * @param {object} props
 * @param {'auth'|'navbar-vertical'|'navbar-top'} [props.at='auth'] Emplacement, qui règle la mise en forme.
 * @param {number} [props.width=58] Largeur de l'image, en pixels.
 * @param {string} [props.className] Classes du bloc logo + nom.
 * @param {string} [props.textClass] Classes du nom.
 * Autres props : transmises au `<Link>`.
 *
 * @example
 * <Logo at="navbar-vertical" width={40} />
 */
const Logo = ({ at = 'auth', width = 58, className, textClass, ...rest }) => {
    return (
        <Link
            to={HabilitationService.habilitations ? '/home' : '/'}
            className={classNames(
                'text-decoration-none',
                { 'navbar-brand text-left': at === 'navbar-vertical' },
                { 'navbar-brand text-left': at === 'navbar-top' },
            )}
            {...rest}
        >
            <div
                className={classNames(
                    'd-flex',
                    {
                        'align-items-center py-3': at === 'navbar-vertical',
                        'align-items-center': at === 'navbar-top',
                        'flex-center fw-bolder fs-5 mb-4': at === 'auth',
                    },
                    className,
                )}
            >
                <img
                    className="me-2"
                    src={logo}
                    alt="Logo"
                    width={width}
                />
                <span className={classNames('font-sans-serif', 'd-none', 'd-sm-block', textClass)}>
                    {window.__ENV__.APP_NAME}
                </span>
                <span className={classNames('font-sans-serif', 'd-sm-none', textClass)}>
                    {window.__ENV__.APP_NAME_SHORT}
                </span>
            </div>
        </Link>
    );
};

export default Logo;
