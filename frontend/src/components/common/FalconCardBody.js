import React from 'react';
import PropTypes from 'prop-types';
import { Card, Tab } from 'react-bootstrap';
import classNames from 'classnames';

// Corps d'une FalconComponentCard (<FalconComponentCard.Body>), sur fond clair par défaut.
// Dans le thème Falcon, il pouvait aussi afficher une démonstration de code en direct (react-live, qui évalue du code
// et exige 'unsafe-eval' dans la CSP) : jamais utilisée dans GPM, elle a été retirée (phase 3) ; seul l'onglet
// d'aperçu, avec son contenu, est conservé.
const FalconCardBody = ({ children, noLight, className }) => {
  return (
    <Card.Body className={classNames({ 'bg-light': !noLight, [className]: className })}>
      <Tab.Content>
        <Tab.Pane eventKey="preview">{children}</Tab.Pane>
      </Tab.Content>
    </Card.Body>
  );
};

FalconCardBody.propTypes = {
  children: PropTypes.node,
  noLight: PropTypes.bool,
  className: PropTypes.string
};

export default FalconCardBody;
