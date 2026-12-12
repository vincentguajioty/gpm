import classNames from 'classnames';
import { Link } from 'react-router';
import logo from 'assets/img/logo.png';

import HabilitationService from 'services/habilitationsService';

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
