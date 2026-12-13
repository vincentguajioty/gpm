import { Card, Tab } from 'react-bootstrap';
import classNames from 'classnames';

/**
 * Corps d'une {@link FalconComponentCard} (`<FalconComponentCard.Body>`), sur fond clair par défaut.
 * Dans le thème Falcon, il pouvait aussi afficher une démonstration de code en direct (react-live, qui évalue du code
 * et exige `'unsafe-eval'` dans la CSP) : jamais utilisée dans GPM, elle a été retirée (phase 3) ; seul l'onglet
 * d'aperçu, avec son contenu, est conservé.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children Contenu de la carte.
 * @param {boolean} [props.noLight] Sans le fond clair (`bg-light`).
 * @param {string} [props.className] Classes supplémentaires.
 */
const FalconCardBody = ({ children, noLight, className }) => {
    return (
        <Card.Body className={classNames({ 'bg-light': !noLight, [className]: className })}>
            <Tab.Content>
                <Tab.Pane eventKey="preview">{children}</Tab.Pane>
            </Tab.Content>
        </Card.Body>
    );
};

export default FalconCardBody;
