import { useState, useEffect } from 'react';
import { Accordion, Form, Row, Col } from 'react-bootstrap';

/**
 * Filtres de la liste des utilisateurs : masquer ceux sans droit de connexion, masquer les comptes anonymisés.
 *
 * @param {object} props
 * @param {Array<object>} props.personnes Utilisateurs.
 * @param {(personnes: Array<object>) => void} props.setPersonnesFiltered Reçoit les utilisateurs retenus.
 */
const UtilisateursFilter = ({ personnes, setPersonnesFiltered }) => {
    const [displayFilter] = useState(true);

    const [filtreConnexion, setFiltreConnexion] = useState(true);
    const [filtreAnonymisation, setFiltreAnonymisation] = useState(true);

    useEffect(() => {
        let tempArray = personnes;

        if (filtreConnexion) {
            tempArray = tempArray.filter((user) => user.connexion_connexion == true);
        }

        if (filtreAnonymisation) {
            tempArray = tempArray.filter((user) => user.cnil_anonyme != true);
        }

        setPersonnesFiltered(tempArray);
    }, [personnes, filtreConnexion, filtreAnonymisation, setPersonnesFiltered]);

    return (
        <Accordion className="mb-3">
            <Accordion.Item
                eventKey="0"
                flush="true"
            >
                <Accordion.Header>Filtres</Accordion.Header>
                <Accordion.Body>
                    {!displayFilter ? (
                        'Chargement du filtre ...'
                    ) : (
                        <>
                            <Row>
                                <Col md={3}>
                                    <Form.Check
                                        id="filtreConnexion"
                                        name="filtreConnexion"
                                        checked={filtreConnexion}
                                        onChange={() => {
                                            setFiltreConnexion(!filtreConnexion);
                                        }}
                                        type="switch"
                                        label="Masquer les utilisateurs sans droits de connexion"
                                    />
                                </Col>
                                <Col md={3}>
                                    <Form.Check
                                        id="filtreAnonymisation"
                                        name="filtreAnonymisation"
                                        checked={filtreAnonymisation}
                                        onChange={() => {
                                            setFiltreAnonymisation(!filtreAnonymisation);
                                        }}
                                        type="switch"
                                        label="Masques les utilisateurs anonymisés"
                                    />
                                </Col>
                            </Row>
                        </>
                    )}
                </Accordion.Body>
            </Accordion.Item>
        </Accordion>
    );
};

export default UtilisateursFilter;
