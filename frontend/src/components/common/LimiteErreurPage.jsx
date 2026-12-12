import { Component } from 'react';
import { Button } from 'react-bootstrap';

/**
 * Limite d'erreur (error boundary) d'une page (repris de Neptune) : en cas d'erreur pendant le chargement ou
 * l'affichage de la page (fichier de la page non téléchargé, réseau coupé…), message et bouton « Réessayer »
 * (rechargement) au lieu d'un écran blanc ; le reste de l'application (menu) reste affiché. Placée par les mises en
 * page autour de leur `<Outlet />`. L'erreur est oubliée quand le chemin change, sans remonter la page affichée
 * (passer de `/lots/1` à `/lots/2` garde le même composant, comme avant).
 *
 * @param {object} props
 * @param {string} props.chemin Chemin de la page affichée (`useLocation().pathname`).
 * @param {React.ReactNode} props.children Page protégée.
 */
class LimiteErreurPage extends Component {
    constructor(props) {
        super(props);
        this.state = { erreur: null, chemin: props.chemin };
    }

    static getDerivedStateFromError(erreur) {
        return { erreur };
    }

    static getDerivedStateFromProps(props, state) {
        return props.chemin !== state.chemin ? { erreur: null, chemin: props.chemin } : null;
    }

    componentDidCatch(erreur) {
        console.error(erreur);
    }

    render() {
        if (this.state.erreur) {
            return (
                <div
                    role="alert"
                    className="text-center py-5"
                >
                    <h2 className="fs-2">La page ne peut pas s'afficher</h2>
                    <p>Vérifiez votre connexion, puis réessayez.</p>
                    <Button
                        variant="primary"
                        onClick={() => window.location.reload()}
                    >
                        Réessayer
                    </Button>
                </div>
            );
        }
        return this.props.children;
    }
}

export default LimiteErreurPage;
