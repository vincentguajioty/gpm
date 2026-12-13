import { Button } from 'react-bootstrap';
import { Link } from 'react-router';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import logoutImg from 'assets/img/icons/45.png';

/**
 * Contenu de la page de déconnexion : illustration, « A bientôt ! » et lien « Espace public » (`/`).
 *
 * @param {object} props
 * @param {string} [props.titleTag='h4'] Balise du titre.
 */
const LogoutContent = ({ titleTag: TitleTag = 'h4' }) => {
    return (
        <>
            <img
                className="d-block mx-auto mb-4"
                src={logoutImg}
                alt="shield"
                width={100}
            />
            <TitleTag>A bientôt !</TitleTag>
            <Button
                as={Link}
                color="primary"
                size="sm"
                className="mt-3"
                to={`/`}
            >
                <FontAwesomeIcon
                    icon="chevron-left"
                    transform="shrink-4 down-1"
                    className="me-1"
                />
                Espace public
            </Button>
        </>
    );
};

export default LogoutContent;
